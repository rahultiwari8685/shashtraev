#!/usr/bin/env bash
set -Eeuo pipefail
umask 027

REPO=/home/deploy/deployments/shashtraev
MARKER=/home/deploy/deployments/shashtraev-deployed-commit
PROD=/var/www/shashtraev

fail() { echo "ERROR: $*" >&2; exit 1; }
[[ "$(hostname -s)" == srv2278013 ]] || fail "Wrong VPS"
[[ "$(id -un)" == deploy ]] || fail "Run as deploy, not root"
[[ -f "$MARKER" ]] || fail "Missing last-deployed commit marker"

exec 9>"$HOME/deployments/.shashtraev-deploy.lock"
flock -n 9 || fail "Another deployment is running"
sudo -v
cd "$REPO"

echo "===== FETCHING GITHUB ====="
git fetch origin main
OLD=$(git rev-parse --verify "$(cat "$MARKER")^{commit}")
NEW=$(git rev-parse --verify FETCH_HEAD)
git merge-base --is-ancestor "$OLD" "$NEW" || fail "Git history diverged"
git log -1 --oneline "$NEW"
if [[ "$OLD" == "$NEW" ]]; then
    echo "This commit is already deployed."
    exit 0
fi

[[ "$(systemctl show shashtraev-backend -p WorkingDirectory --value)" == "$PROD/backend" ]] || fail "Unexpected backend working directory"
[[ "$(systemctl show shashtraev-backend -p User --value)" == sev-backend ]] || fail "Unexpected backend service user"
[[ "$(systemctl show shashtraev-frontend -p WorkingDirectory --value)" == "$PROD/frontend" ]] || fail "Unexpected frontend working directory"
sudo test -f "$PROD/admin/dist/index.html" || fail "Verify live admin directory first"
if git ls-tree -r --name-only "$NEW" | grep -E '(^|/)(\.env($|\.)|node_modules/|\.next/|.*\.pem$|.*\.key$)' | grep -vE '\.env\.(example|sample|template)$'; then
    fail "Unexpected secrets or generated files in GitHub"
fi

echo "===== PREPARING CLEAN BUILD ====="
BUILD=$(sudo -u sev-build mktemp -d /home/sev-build/build.XXXXXX)
echo "Build directory: $BUILD"
git archive "$NEW" | sudo -u sev-build tar -xf - -C "$BUILD"
sudo -u sev-build mkdir -p "$BUILD/.home"

# Compare Git blobs with production using LF-normalized content.
# Preserve verified localhost binding even if GitHub has not added it yet.
python3 - "$OLD" "$NEW" "$BUILD" "$PROD" <<'PYTHON'
import re
import subprocess as sp
import sys
from pathlib import Path

old_ref, new_ref, build, prod = sys.argv[1:]
build, prod = Path(build), Path(prod)
def git(*args):
    return sp.check_output(["git", *args])
def norm(data):
    return data.replace(b"\r\n", b"\n") if data is not None else None
def tracked(ref):
    return {p.decode() for p in git("ls-tree", "-r", "-z", "--name-only", ref, "--", "backend/src", "backend/scripts").split(b"\0") if p}
def content(ref, path, files):
    return git("show", f"{ref}:{path}") if path in files else None
def live(path):
    filename = str(prod / path)
    if sp.run(["sudo", "test", "-L", filename]).returncode == 0:
        raise SystemExit(f"Unexpected production symlink: {path}")
    if sp.run(["sudo", "test", "-f", filename]).returncode != 0:
        return None
    return sp.check_output(["sudo", "cat", filename])
def bind_local(data):
    if data is None:
        return None
    # Accept the known server.js listen signature, including formatting changes.
    secured = rb"""\.listen\(\s*config\.port\s*,\s*["']127\.0\.0\.1["']\s*,"""
    if len(re.findall(secured, data)) == 1:
        return data
    unbound = rb"(\.listen\(\s*config\.port\s*,)(\s*)(?=\(\)\s*=>)"
    out, count = re.subn(unbound, lambda m: m[1]+m[2]+b'"127.0.0.1",'+m[2], data)
    if count != 1 or len(re.findall(secured, out)) != 1:
        return None
    return out

old_files, new_files = tracked(old_ref), tracked(new_ref)
pending, conflicts = [], []
for path in sorted(old_files | new_files):
    old = norm(content(old_ref, path, old_files))
    new_raw = content(new_ref, path, new_files)
    new = norm(new_raw)
    raw_live = live(path)
    current = norm(raw_live)

    if path == "backend/src/server.js":
        secure_old, secure_new = bind_local(old), bind_local(new)
        if secure_new is not None and (
            current == old or current == new or
            (secure_old is not None and current == secure_old) or current == secure_new
        ):
            pending.append((path, secure_new))
            print("LOCALHOST BINDING VERIFIED:", path)
        else:
            conflicts.append(path)
        continue

    if current == old or current == new:
        if old != new:
            print("SAFE TO UPDATE:", path)
    elif old == new and raw_live is not None:
        pending.append((path, raw_live))
        print("PRESERVING PRODUCTION CHANGE:", path)
    else:
        conflicts.append(path)

# Do not silently remove any live-only backend source files.
for item in sp.check_output(["sudo", "find", str(prod/"backend/src"), str(prod/"backend/scripts"), "-type", "f", "-print0"]).split(b"\0"):
    if item:
        path = str(Path(item.decode()).relative_to(prod))
        if path not in old_files and path not in new_files:
            conflicts.append(path)

# Only the selected backend runtime paths are deployed by this script.
for item in git("diff", "--name-only", "-z", old_ref, new_ref, "--", "backend").split(b"\0"):
    if item:
        path = item.decode()
        if not (path.startswith(("backend/src/", "backend/scripts/", "backend/tests/")) or
                path in {"backend/package.json", "backend/package-lock.json", "backend/.env.example", "backend/.gitignore", "backend/README.md"}):
            conflicts.append(f"Unsupported backend path change: {path}")

if conflicts:
    for path in sorted(set(conflicts)):
        print("PRODUCTION CONFLICT:", path, file=sys.stderr)
    raise SystemExit("Stopped before deployment; review conflicting files")

for path, data in pending:
    dest = build/path
    sp.run(["sudo", "-u", "sev-build", "mkdir", "-p", str(dest.parent)], check=True)
    sp.run(["sudo", "-u", "sev-build", "tee", str(dest)], input=data, stdout=sp.DEVNULL, check=True)
print("SUCCESS: Backend source prepared")
PYTHON

# Retain audited production pins and lockfile when the repo manifests are unchanged.
if git diff --quiet "$OLD" "$NEW" -- backend/package.json backend/package-lock.json; then
    sudo install -o sev-build -g sev-build -m 640 "$PROD/backend/package.json" "$BUILD/backend/package.json"
    if sudo test -f "$PROD/backend/package-lock.json"; then
        sudo install -o sev-build -g sev-build -m 640 "$PROD/backend/package-lock.json" "$BUILD/backend/package-lock.json"
    else
        sudo -u sev-build rm -f "$BUILD/backend/package-lock.json"
    fi
fi

sandbox=(
    --wait --pipe --collect
    --uid=sev-build --gid=sev-build
    "--working-directory=$BUILD"
    "--setenv=HOME=$BUILD/.home"
    --property=CPUQuota=100%
    --property=MemoryHigh=2G
    --property=MemoryMax=3G
    --property=TasksMax=128
    --property=RuntimeMaxSec=20min
    --property=PrivateTmp=yes
    --property=PrivateDevices=yes
    --property=NoNewPrivileges=yes
    --property=ProtectSystem=strict
    --property=ProtectKernelTunables=yes
    --property=ProtectControlGroups=yes
    "--property=ReadWritePaths=$BUILD"
    "--property=InaccessiblePaths=/home/deploy /home/th-build /root /var/www -/home/topheadlines -/run/docker.sock"
)

echo "===== INSTALLING AND AUDITING DEPENDENCIES ====="
sudo systemd-run --unit=shashtraev-release-install "${sandbox[@]}" /bin/bash -c '
set -e
for app in backend admin frontend; do
    echo "===== $app ====="
    (
        cd "$app"
        if [ ! -f package-lock.json ]; then
            npm install --package-lock-only --ignore-scripts --no-audit --no-fund
        fi
        npm ci --include=dev --ignore-scripts --no-audit --no-fund
        npm audit --audit-level=high
    )
done
'

echo "===== TESTING AND BUILDING ====="
sudo systemd-run --unit=shashtraev-release-build "${sandbox[@]}" --property=PrivateNetwork=yes --setenv=NEXT_TELEMETRY_DISABLED=1 --setenv=NODE_OPTIONS=--max-old-space-size=2048 --setenv=NEXT_PUBLIC_API_URL=https://shashtraev.com/api --setenv=CMS_INTERNAL_API_URL=http://127.0.0.1:5007/api --setenv=SITE_URL=https://shashtraev.com --setenv=VITE_API_URL=https://shashtraev.com/api --setenv=VITE_WEBSITE_URL=https://shashtraev.com /bin/bash -c '
set -e
(cd backend && npm run check && npm test && node --input-type=module -e "await import(\"./src/app.js\")")
(cd admin && npm test && npm run build && test -f dist/index.html)
(cd frontend && npm run typecheck && npm run build && test -f .next/BUILD_ID)
'

echo "===== PREPARING PRODUCTION RELEASE ====="
sudo bash -s -- "$BUILD" <<'RELEASE'
set -Eeuo pipefail
umask 027
build="$1"
prod=/var/www/shashtraev
test -f "$build/admin/dist/index.html"
test -f "$build/frontend/.next/BUILD_ID"
test -f "$build/backend/package-lock.json"
test -f "$prod/admin/dist/index.html"
frontend_user=$(systemctl show shashtraev-frontend -p User --value)
frontend_group=$(systemctl show shashtraev-frontend -p Group --value)
test -n "$frontend_user"
frontend_group=${frontend_group:-$(id -gn "$frontend_user")}
backup=$(mktemp -d "$prod/.rollback.XXXXXX")
stage=$(mktemp -d "$prod/.stage.XXXXXX")
mkdir -p "$stage/backend" "$stage/frontend" "$stage/admin"
paths=()
saved=()
installed=()

for item in src scripts package.json package-lock.json node_modules; do
    rsync -a --safe-links --chown=root:sev-backend --chmod=u=rwX,g=rX,o= "$build/backend/$item" "$stage/backend/"
    paths+=("backend/$item")
done
for file in "$build/frontend/"* "$build/frontend/.next"; do
    item=$(basename "$file")
    case "$item" in uploads|logs|data) continue;; esac
    rsync -a --safe-links --chown="root:$frontend_group" --chmod=u=rwX,g=rX,o= "$file" "$stage/frontend/"
    paths+=("frontend/$item")
done
rm -rf -- "$stage/frontend/.next/cache"
install -d -o "$frontend_user" -g "$frontend_group" -m 750 "$stage/frontend/.next/cache"

rsync -a --safe-links --chown=root:www-data --chmod=u=rwX,g=rX,o=rX "$build/admin/dist" "$stage/admin/"
paths+=("admin/dist")

# Keep old immutable assets available to clients with open pages.
if [[ -d "$prod/frontend/.next/static" && -d "$stage/frontend/.next/static" ]]; then
    rsync -a --ignore-existing --safe-links --chown="root:$frontend_group" --chmod=u=rwX,g=rX,o= "$prod/frontend/.next/static/" "$stage/frontend/.next/static/"
fi
if [[ -d "$prod/admin/dist/assets" && -d "$stage/admin/dist/assets" ]]; then
    rsync -a --ignore-existing --safe-links --chown=root:www-data --chmod=u=rwX,g=rX,o=rX "$prod/admin/dist/assets/" "$stage/admin/dist/assets/"
fi

rollback() {
    trap - ERR INT TERM
    set +e
    echo "Release failed. Attempting rollback. Backup: $backup" >&2
    systemctl stop shashtraev-backend shashtraev-frontend
    for rel in "${installed[@]}"; do
        mv -- "$prod/$rel" "$stage/$rel"
    done
    for rel in "${saved[@]}"; do
        mv -- "$backup/$rel" "$prod/$rel"
    done
    systemctl start shashtraev-backend shashtraev-frontend
    systemctl is-active shashtraev-backend shashtraev-frontend
    echo "Verify the restored services before retrying."
    exit 1
}
trap rollback ERR INT TERM
systemctl stop shashtraev-backend shashtraev-frontend
for rel in "${paths[@]}"; do
    mkdir -p "$backup/$(dirname "$rel")"
    if [[ -e "$prod/$rel" || -L "$prod/$rel" ]]; then
        mv -- "$prod/$rel" "$backup/$rel"
        saved+=("$rel")
    fi
    mv -- "$stage/$rel" "$prod/$rel"
    installed+=("$rel")
done
systemctl start shashtraev-backend shashtraev-frontend

echo "===== VERIFYING RELEASE ====="
healthy=no
for attempt in $(seq 1 30); do
    if curl -fsS --max-time 5 http://127.0.0.1:5007/api/health >/dev/null 2>&1 &&
       curl -fsS --max-time 5 http://127.0.0.1:3007/ >/dev/null 2>&1; then
        healthy=yes
        break
    fi
    sleep 2
done
test "$healthy" = yes
systemctl is-active shashtraev-backend shashtraev-frontend
ss -H -lnt 'sport = :5007' | awk '$4 != "127.0.0.1:5007" {bad=1} END {exit (NR != 1 || bad)}'
ss -H -lnt 'sport = :3007' | awk '$4 != "127.0.0.1:3007" {bad=1} END {exit (NR != 1 || bad)}'
test -s "$prod/admin/dist/index.html"
trap - ERR INT TERM
echo "Backup: $backup"
echo "SUCCESS: Production release healthy"
RELEASE

printf '%s\n' "$NEW" > "$MARKER.tmp"
mv -- "$MARKER.tmp" "$MARKER"
sudo -u sev-build rm -rf -- "$BUILD" || echo "Build cleanup incomplete: $BUILD"
echo "SUCCESS: ShashtraEV deployed at $NEW"

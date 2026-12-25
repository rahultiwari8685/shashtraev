import { imageCredits } from "@/lib/photos";
export default function Page() {
  return (
    <div className="container page">
      <h1>Image credits</h1>
      <p>
        Vehicle reference photographs are used for this demonstration. Display
        crops and overlays are applied in the browser; listing data is
        fictional.
      </p>
      <div className="detail-box">
        {imageCredits.map((c) => (
          <p key={c.file}>
            <a className="text-link" href={c.source}>
              {c.file}
            </a>{" "}
            — {c.author},{" "}
            <a
              href={
                c.license === "CC0 1.0"
                  ? "https://creativecommons.org/publicdomain/zero/1.0/"
                  : "https://creativecommons.org/licenses/by-sa/4.0/"
              }
            >
              {c.license}
            </a>
            .
          </p>
        ))}
        <p>
          Camaro hero photograph:{" "}
          <a
            className="text-link"
            href="https://images.unsplash.com/photo-1492144534655-ae79c964c9d7"
          >
            Unsplash image
          </a>
          , subject to the{" "}
          <a href="https://unsplash.com/license">Unsplash license</a>.
        </p>
      </div>
    </div>
  );
}

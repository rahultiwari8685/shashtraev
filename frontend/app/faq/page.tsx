import { Breadcrumb } from "@/components/listing";
export default function Page() {
  return (
    <div className="container page">
      <Breadcrumb title="FAQs" />
      <h1>Frequently asked questions</h1>
      {[
        [
          "How do I find a car?",
          "Use the search panel or browse the inventory with filters.",
        ],
        [
          "Can I save or compare vehicles?",
          "Yes. Use the heart and compare buttons on vehicle cards. Your selections are stored in this browser.",
        ],
        [
          "Can I add my own car?",
          "Use Add listing. In this demo, listings are stored locally.",
        ],
        [
          "How is the monthly payment calculated?",
          "The calculator uses standard amortization based on loan amount, annual interest rate and term.",
        ],
      ].map(([q, a]) => (
        <details className="detail-box" key={q}>
          <summary>{q}</summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}

import { Hero } from "@/components/hero";
import { JsonLd } from "@/components/json-ld";

const SITE_URL = "https://hello2forever.vatsalyaaa.me";

const articleSchema = {
  "@context": "https://schema.org",
  "@type": "ScholarlyArticle",
  headline:
    "From Hello to Forever: A Stochastic Hazard Model of Conversation-to-Relationship Transition",
  author: { "@type": "Person", name: "Vatsalya Bhadaurya" },
  publisher: { "@type": "Person", name: "Vatsalya Bhadaurya" },
  datePublished: "2026-11-28",
  image: `${SITE_URL}/opengraph-image`,
  url: SITE_URL,
  keywords:
    "relationship formation, survival analysis, competing risks, Markov chains, computational social science",
  abstract:
    "VATS is a discrete-time competing-risks hazard model over five relationship stages driven by four observable interaction signals and a latent chemistry term, validated on 100,000 synthetic dyads.",
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What share of conversations become a long-term relationship?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "In this calibrated model, 7.1% of sustained conversations become a relationship lasting at least two years, and 60% end within four weeks.",
      },
    },
    {
      "@type": "Question",
      name: "What matters most for a conversation becoming a relationship?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Attunement, how often partners turn toward each other's bids for connection. Dyads with a turn-toward rate of 70% or more are about 14 times as likely to reach a long-term relationship as those below 40%.",
      },
    },
    {
      "@type": "Question",
      name: "What is the chemistry ceiling?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Observable behaviour predicts long-term outcomes with an AUC of 0.84; adding a latent chemistry term lifts it to 0.94. The 0.11 gap is the chemistry ceiling, the part of attraction that behaviour alone cannot forecast.",
      },
    },
    {
      "@type": "Question",
      name: "Is this based on real couples?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "No. The results are properties of a calibrated model validated on 100,000 synthetic dyads, not empirical findings about real couples. The model must not be used to score a real person without consent.",
      },
    },
  ],
};

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <JsonLd data={articleSchema} />
      <JsonLd data={faqSchema} />
      <Hero />
    </div>
  );
}

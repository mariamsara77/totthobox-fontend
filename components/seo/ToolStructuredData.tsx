export interface ToolStructuredDataProps {
  name: string;
  description: string;
  url: string;
  applicationCategory?:
    | "UtilityApplication"
    | "BusinessApplication"
    | "EducationalApplication"
    | "FinanceApplication"
    | "DeveloperApplication"
    | "CalculatorApplication"
    | "DesignApplication"
    | "EntertainmentApplication"
    | "ReferenceApplication"
    | (string & {});
  featureList?: string[];
}

export default function ToolStructuredData({
  name,
  description,
  url,
}: ToolStructuredDataProps) {
  // Emit WebPage rather than WebApplication/SoftwareApplication so pages without
  // verified user ratings/reviews do not trigger invalid SoftwareApplication rich-result errors.
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name,
    description,
    url,
    inLanguage: "bn-BD",
    isPartOf: {
      "@type": "WebSite",
      name: "Totthobox",
      url: "https://totthobox.com",
    },
    publisher: {
      "@type": "Organization",
      name: "Totthobox",
      url: "https://totthobox.com",
      logo: {
        "@type": "ImageObject",
        url: "https://totthobox.com/og-image.png",
      },
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

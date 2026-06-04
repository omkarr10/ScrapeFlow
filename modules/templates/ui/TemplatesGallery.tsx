import { TemplatesGetMany } from "../types";
import TemplateGalleryCard from "./components/template-gallery-card";

interface Props {
  templates: TemplatesGetMany;
}

const TemplatesGallery = ({ templates }: Props) => {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {templates.map((template) => (
        <TemplateGalleryCard key={template.id} template={template} />
      ))}
    </div>
  );
};

export default TemplatesGallery;

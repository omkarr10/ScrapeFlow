import { Button } from "@/components/ui/button";
import { DownloadIcon, ImageOffIcon, ImagesIcon, LinkIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ImageScrapedItem } from "../../types";

interface Props {
  images: ImageScrapedItem[];
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const handleSingleDownload = (imageUrl: string) => {
  const link = document.createElement("a");
  link.href = `/api/image-proxy?url=${encodeURIComponent(imageUrl)}`;
  link.target = "_blank";
  link.rel = "noreferrer";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const ImageScraperDownloadAllButton = ({
  images,
}: {
  images: ImageScrapedItem[];
}) => {
  const [isDownloadingAll, setIsDownloadingAll] = useState(false);

  const handleDownloadAll = async () => {
    if (images.length === 0 || isDownloadingAll) return;

    setIsDownloadingAll(true);

    try {
      for (const image of images) {
        handleSingleDownload(image.imageUrl);
        await sleep(220);
      }
      toast.success(`Started ${images.length} downloads`);
    } finally {
      setIsDownloadingAll(false);
    }
  };

  return (
    <Button
      size="sm"
      variant="outline"
      onClick={handleDownloadAll}
      disabled={images.length === 0 || isDownloadingAll}
    >
      <DownloadIcon className="size-4" />
      {isDownloadingAll ? "Downloading..." : "Download All"}
    </Button>
  );
};

const ImageScraperResults = ({ images }: Props) => {
  const [brokenUrls, setBrokenUrls] = useState<Record<string, boolean>>({});

  return (
    <div className="h-full overflow-y-auto pr-1 no-scrollbar">
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 pb-1">
        {images.map((image, index) => {
          const isBroken = brokenUrls[image.imageUrl];

          return (
            <div
              key={`${image.imageUrl}-${index}`}
              className="rounded-xl border bg-background overflow-hidden group"
            >
              <div className="relative h-44 w-full bg-muted/40">
                {isBroken ? (
                  <div className="h-full w-full flex items-center justify-center text-muted-foreground">
                    <ImageOffIcon className="size-6" />
                  </div>
                ) : (
                  <a href={image.imageUrl} target="_blank" rel="noreferrer">
                    <img
                      src={image.imageUrl}
                      alt={image.alt || "image"}
                      className="h-full w-full object-cover"
                      onError={() =>
                        setBrokenUrls((prev) => ({
                          ...prev,
                          [image.imageUrl]: true,
                        }))
                      }
                    />
                  </a>
                )}

                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2">
                  <div className="text-[11px] text-white/90">
                    {image.width && image.height
                      ? `${image.width} x ${image.height}`
                      : "Unknown size"}
                  </div>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="self-end"
                    onClick={() => handleSingleDownload(image.imageUrl)}
                  >
                    <DownloadIcon className="size-3.5" />
                    Download
                  </Button>
                </div>
              </div>

              <div className="p-2.5 space-y-1">
                <p className="text-xs text-muted-foreground truncate">
                  {image.alt || "No description"}
                </p>
                {image.sourcePageUrl ? (
                  <a
                    href={image.sourcePageUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-primary inline-flex items-center gap-1 truncate"
                  >
                    <LinkIcon className="size-3" />
                    Source page
                  </a>
                ) : (
                  <span className="text-[11px] text-muted-foreground inline-flex items-center gap-1">
                    <ImagesIcon className="size-3" />
                    Source unavailable
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ImageScraperResults;

import { imageSrc } from "./image-url";
import React, { useEffect } from "react";
import Latex from "react-latex-next";
import "katex/dist/katex.min.css";
import { Image } from "antd";
import { useImageSize } from "./image-size";

interface CellContentProps {
  exp: string;
  resourceUrl: string;
}
const CellContent = ({ exp, resourceUrl }: CellContentProps) => {
  const [snippets, setSnippets] = React.useState<Record<string, any>[]>([]);
  const size = useImageSize();

  useEffect(() => {
    const snippets = splitContent(exp);
    console.log({ snippets });
    setSnippets(snippets);
  }, [exp]);

  function splitContent(content: string) {
    const regexToReplaceImgStart = "{{imgcell_";
    const regexToReplaceImgEnd = "_imgcell}}";
    const parts = content
      .replaceAll(regexToReplaceImgStart, "###IMG_URL_")
      .replaceAll(regexToReplaceImgEnd, "###")
      .split("###")
      .map((part) => {
        if (part.startsWith("IMG_URL_")) {
          const img = part.replace("IMG_URL_", "");
          return { type: "image", img };
        }
        return { type: "latex", latex: part };
      })
      .filter((part) => part.latex?.trim() || part.img?.trim());

    console.log({ cellParts: parts });
    return parts;
  }

  if (!snippets.length) return <td></td>;

  return (
    <td style={{ padding: "0.5rem" }}>
      {/* Label and picture share a line ("A. [picture]"); long content wraps */}
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "0.5rem" }}>
      {snippets?.map((snippet, index) => {
        if (snippet.type === "image") {
          return (
            <div key={index} style={{ margin: "0.25rem 0", maxWidth: "100%" }}>
              <Image
                height={size.cellHeight}
                width={"auto"}
                alt=""
                src={imageSrc(resourceUrl, snippet.img)}
              />
            </div>
          );
        }
        return (
          <div key={index}>
            <Latex>{snippet.latex}</Latex>
          </div>
        );
      })}
      </div>
    </td>
  );
};

export default CellContent;

// mon-projet-fullstack/client/src/components/MessageFiles.jsx
import React, { useMemo } from "react";

function MessageFiles({ files, openViewer }) {

    const ImageStack = ({ images, openViewer }) => {
        const count = images.length;

        if (!count) return null;

        return (
          <div
            onClick={() => openViewer(images)}
            className="relative w-[140px] h-[140px] cursor-pointer"
          >
            {/* 3ème */}
            {count >= 3 && (
              <img
                src={images[2]}
                className="
                  absolute
                  left-2
                  w-[160px]
                  h-[160px]
                  object-cover
                  rounded-[28px]
                  rotate-[4deg]
                  z-10
                  shadow-md
                "
              />
            )}

            {/* 2ème */}
            {count >= 2 && (
              <img
                src={images[1]}
                className="
                  absolute
                  right-2
                  w-[160px]
                  h-[160px]
                  object-cover
                  rounded-[28px]
                  rotate-[-4deg]
                  z-20
                  shadow-lg
                "
              />
            )}

            {/* Première */}
            <div className="relative z-30">
              <img
                src={images[0]}
                className="
                  relative
                  top-0
                  w-full
                  h-[165px]
                  object-cover
                  rounded-[28px]
                  shadow-xl
                "
              />

              {count > 1 && (
                <div
                  className="
                    absolute
                    inset-0
                    rounded-[28px]
                    bg-black/25
                    flex
                    items-center
                    justify-center
                  "
                >
                  <span className="text-white text-4xl font-bold drop-shadow-xl">
                    +{count - 1}
                  </span>
                </div>
              )}
            </div>
          </div>
        );
      };

  const attachments = useMemo(() => {
    if (!files) return [];

    const normalized = Array.isArray(files)
      ? files
      : (() => {
          try {
            return JSON.parse(files);
          } catch {
            return [files];
          }
        })();

    // return normalized.map((file) => {
    //   if (typeof file === "string") {

    //     const ext = file.split(".").pop().toLowerCase();

    //     let type = "file";

    //     if (["jpg", "jpeg", "png", "gif", "webp"].includes(ext))
    //       type = "image";
    //     else if (["mp4", "mov", "avi", "webm", "mkv"].includes(ext))
    //       type = "video";
    //     else if (["mp3", "wav", "ogg", "webm", "m4a"].includes(ext))
    //       type = "audio";
    //     else if (ext === "pdf")
    //       type = "pdf";

    //     return {
    //       url: `http://localhost:5000/uploads/${file}`,
    //       type,
    //     };
    //   }

    //   return {
    //     url: `http://localhost:5000/uploads/${file.filename}`,
    //     type: file.type || file.mimetype,
    //   };
    // });
    return normalized.map((file) => {

      // Anciennes données (compatibilité)
      if (typeof file === "string") {

          const ext = file.split(".").pop().toLowerCase();

          let type = "file";

          if (["jpg","jpeg","png","gif","webp"].includes(ext))
              type = "image";
          else if (["mp4","mov","avi","mkv"].includes(ext))
              type = "video";
          else if (["mp3","wav","ogg","m4a"].includes(ext))
              type = "audio";
          else if (ext === "pdf")
              type = "application/pdf";

          return {
              url: `http://localhost:5000/uploads/${file}`,
              type
          };
      }

      // Nouvelles données
      return {
          url: `http://localhost:5000/uploads/${file.filename}`,
          type: file.mimetype
      };
    });
  }, [files]);

  if (!attachments.length) return null;

  const first = attachments[0];

  if (first.type.startsWith("image")) {
    return (
      <ImageStack
        images={attachments.map((f) => f.url)}
        openViewer={openViewer}
      />
    );
  }

  if (first.type.startsWith("video")) {
    return (
      <video
        controls
        className="rounded-2xl max-w-[150px] max-h-[150px]"
      >
        <source src={first.url} />
      </video>
    );
  }

  if (first.type.startsWith("audio")) {
    return (
      <audio
        controls
        preload="metadata"
        className="w-[230px]"
      >
        <source src={first.url} />
      </audio>
    );
  }

  if (first.type === "pdf") {
    return (
      <a
        href={first.url}
        target="_blank"
        rel="noreferrer"
      >
        📄 PDF
      </a>
    );
  }
  // if (first.type === "application/pdf") {
  //   return (
  //       <a
  //           href={first.url}
  //           target="_blank"
  //           rel="noreferrer"
  //       >
  //           📄 PDF
  //       </a>
  //   );
  // }

  return (
    <a
      href={first.url}
      target="_blank"
      rel="noreferrer"
    >
      📎 Télécharger
    </a>
  );
}

export default React.memo(MessageFiles);
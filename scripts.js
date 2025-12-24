(function () {
  console.log("Loading script ...");

  let script = document.createElement("script");
  script.onload = function () {
    const { jsPDF } = window.jspdf;

    // Generate a PDF from images with "blob:" sources.
    let pdf = null;
    let imgElements = document.getElementsByTagName("img");
    let validImgs = [];
    let initPDF = true;

    console.log("Scanning content ...");
    for (let i = 0; i < imgElements.length; i++) {
      let img = imgElements[i];

      let checkURLString = "blob:https://drive.google.com/";
      if (img.src.substring(0, checkURLString.length) !== checkURLString) {
        continue;
      }
      validImgs.push(img);
    }

    if (validImgs.length === 0) {
        console.error("No valid Google Drive images found! Make sure you scroll down to load all pages first.");
        return;
    }

    console.log(`${validImgs.length} content found!`);
    console.log("Generating PDF file ...");
    
    for (let i = 0; i < validImgs.length; i++) {
      let img = validImgs[i];
      let canvasElement = document.createElement("canvas");
      let con = canvasElement.getContext("2d");
      canvasElement.width = img.naturalWidth;
      canvasElement.height = img.naturalHeight;
      con.drawImage(img, 0, 0, img.naturalWidth, img.naturalHeight);
      let imgData = canvasElement.toDataURL();

      let orientation;
      if (img.naturalWidth > img.naturalHeight) {
        orientation = "l"; // Landscape
      } else {
        orientation = "p"; // Portrait
      }

      let pageWidth = img.naturalWidth;
      let pageHeight = img.naturalHeight;

      if (initPDF) {
        pdf = new jsPDF({
          orientation: orientation,
          unit: "px",
          format: [pageWidth, pageHeight],
        });
        initPDF = false;
      }

      if (!initPDF) {
         // Agar page ka size change ho raha ha to current page ka format set karen
         pdf.setPage(i + 1); 
      }

      pdf.addImage(imgData, "PNG", 0, 0, pageWidth, pageHeight, "", "SLOW");
      
      if (i !== validImgs.length - 1) {
          // Aglay page k liye size detect karen
          let nextImg = validImgs[i+1];
          let nextOrientation = nextImg.naturalWidth > nextImg.naturalHeight ? "l" : "p";
          pdf.addPage([nextImg.naturalWidth, nextImg.naturalHeight], nextOrientation);
      }

      const percentages = Math.floor(((i + 1) / validImgs.length) * 100);
      console.log(`Processing content ${percentages}%`);
    }

    // --- Title Handling (Fixed) ---
    let title = "Document";
    try {
        let metaTag = document.querySelector('meta[itemprop="name"]');
        if (metaTag && metaTag.content) {
            title = metaTag.content;
        } else {
            title = document.title || "Google_Drive_Document";
        }
    } catch (e) {
        title = "Google_Drive_Document";
    }

    // Clean title string
    title = title.replace(/[:\\/*?"<>|]/g, "_"); // Remove illegal filename characters

    if (title.split(".").pop() !== "pdf") {
      title = title + ".pdf";
    }

    // Download the generated PDF.
    console.log("Downloading PDF file: " + title);
    pdf.save(title, { returnPromise: true }).then(() => {
      document.body.removeChild(script);
      console.log("PDF downloaded!");
    });
  };

  // Load the jsPDF library using the trusted URL.
  let scriptURL = "https://unpkg.com/jspdf@latest/dist/jspdf.umd.min.js";
  let trustedURL;
  if (window.trustedTypes && trustedTypes.createPolicy) {
    const policy = trustedTypes.createPolicy("myPolicy", {
      createScriptURL: (input) => {
        return input;
      },
    });
    trustedURL = policy.createScriptURL(scriptURL);
  } else {
    trustedURL = scriptURL;
  }

  script.src = trustedURL;
  document.body.appendChild(script);
})();
// osascript -l JavaScript tools/pdf-pages.js in.pdf out-prefix height   (macOS PDFKit, nothing to install)
ObjC.import("PDFKit"); ObjC.import("AppKit");
function run([src, out, height]) {
  const doc = $.PDFDocument.alloc.initWithURL($.NSURL.fileURLWithPath(src)), sizes = [];
  for (let i = 0; i < doc.pageCount; i++) {
    const page = doc.pageAtIndex(i), b = page.boundsForBox($.kPDFDisplayBoxMediaBox), h = +height, w = Math.round(h * b.size.width / b.size.height);
    const rep = $.NSBitmapImageRep.alloc.initWithBitmapDataPlanesPixelsWidePixelsHighBitsPerSampleSamplesPerPixelHasAlphaIsPlanarColorSpaceNameBytesPerRowBitsPerPixel(null, w, h, 8, 4, true, false, $.NSDeviceRGBColorSpace, 0, 0);
    const g = $.NSGraphicsContext.graphicsContextWithBitmapImageRep(rep), c = g.CGContext;
    $.CGContextSetRGBFillColor(c, 1, 1, 1, 1); $.CGContextFillRect(c, $.CGRectMake(0, 0, w, h)); $.CGContextScaleCTM(c, h / b.size.height, h / b.size.height);
    page.drawWithBoxToContext($.kPDFDisplayBoxMediaBox, c);
    rep.representationUsingTypeProperties($.NSBitmapImageFileTypePNG, $()).writeToFileAtomically(`${out}-${String(i + 1).padStart(2, "0")}.png`, true); sizes.push(`${w}x${h}`);
  }
  return `${doc.pageCount} pages ${sizes[0]}`;
}

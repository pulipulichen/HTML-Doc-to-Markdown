import { test, expect } from '@playwright/test';

const SAMPLE_FILE_NAME = 'A. PVE-3-2-PVE的儲存 - 2026.pptx';

async function createPptxBuffer(page) {
  const base64 = await page.evaluate(async () => {
    const zip = new JSZip();
    const textShape = function (id, text) {
      return '<p:sp><p:nvSpPr><p:cNvPr id="' + id + '" name="Text ' + id + '"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>' +
        '<p:spPr/><p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr/><a:t>' + text + '</a:t></a:r></a:p></p:txBody></p:sp>';
    };
    const pictureShape = function (id, relationshipId) {
      return '<p:pic><p:nvPicPr><p:cNvPr id="' + id + '" name="Picture ' + id + '"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr>' +
        '<p:blipFill><a:blip r:embed="' + relationshipId + '"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr/></p:pic>';
    };
    const tableShape = function (text) {
      return '<p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id="20" name="Table"/><p:cNvGraphicFramePr/><p:nvPr/></p:nvGraphicFramePr><p:xfrm/>' +
        '<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/table"><a:tbl><a:tblPr/><a:tblGrid><a:gridCol w="1"/></a:tblGrid>' +
        '<a:tr h="1"><a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:r><a:rPr/><a:t>' + text + '</a:t></a:r></a:p></a:txBody><a:tcPr/></a:tc></a:tr>' +
        '</a:tbl></a:graphicData></a:graphic></p:graphicFrame>';
    };
    const slideXml = function (shapeMarkup) {
      return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
        '<p:cSld><p:spTree><p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>' +
        shapeMarkup + '</p:spTree></p:cSld></p:sld>';
    };
    const relsXml = function (relationships) {
      return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + relationships + '</Relationships>';
    };

    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const context = canvas.getContext('2d');
    context.fillStyle = '#ff0000';
    context.fillRect(0, 0, 1, 1);
    const png = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));

    zip.file('ppt/presentation.xml',
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
      '<p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<p:sldIdLst><p:sldId id="256" r:id="rIdFirst"/><p:sldId id="257" r:id="rIdSecond"/></p:sldIdLst></p:presentation>');
    zip.file('ppt/_rels/presentation.xml.rels', relsXml(
      '<Relationship Id="rIdFirst" Type="slide" Target="slides/slide2.xml"/>' +
      '<Relationship Id="rIdSecond" Type="slide" Target="slides/slide1.xml"/>'));
    zip.file('ppt/slides/slide2.xml', slideXml(
      textShape('2', 'Before image') +
      pictureShape('3', 'rIdImage1') +
      tableShape('Middle table') +
      pictureShape('4', 'rIdImage2') +
      textShape('5', 'After image')));
    zip.file('ppt/slides/_rels/slide2.xml.rels', relsXml(
      '<Relationship Id="rIdImage1" Type="image" Target="../media/image1.png"/>' +
      '<Relationship Id="rIdImage2" Type="image" Target="../media/image2.png"/>'));
    zip.file('ppt/slides/slide1.xml', slideXml(textShape('6', 'Second slide without images')));
    zip.file('ppt/media/image1.png', png);
    zip.file('ppt/media/image2.png', png);

    return zip.generateAsync({ type: 'base64' });
  });

  return Buffer.from(base64, 'base64');
}

async function uploadSamplePptx(page) {
  await page.goto('http://localhost:8080');
  await page.locator('#fileInput').setInputFiles({
    name: SAMPLE_FILE_NAME,
    mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    buffer: await createPptxBuffer(page)
  });
  await expect(page.locator('#markdownPreview')).toContainText('Slide 1');
}

test('ZIP export passes the complete PPTX basename to the downloader (#4)', async ({ page }) => {
  await uploadSamplePptx(page);
  await page.evaluate(() => {
    window.__savedZipFileName = '';
    window.saveAs = function (_blob, fileName) {
      window.__savedZipFileName = fileName;
    };
  });
  await page.locator('#downloadBtn').click();
  await expect.poll(() => page.evaluate(() => window.__savedZipFileName))
    .toBe('A. PVE-3-2-PVE的儲存 - 2026.zip');
});

test('PPTX images follow presentation order and stay with slide content (#5)', async ({ page }) => {
  await uploadSamplePptx(page);
  const markdown = await page.locator('#markdownPreview').textContent();

  const firstSlide = markdown.split('## Slide 1')[1].split('## Slide 2')[0];
  expect(firstSlide.indexOf('Before image')).toBeLessThan(firstSlide.indexOf('![[attachments/image1.png]]'));
  expect(firstSlide.indexOf('![[attachments/image1.png]]')).toBeLessThan(firstSlide.indexOf('Middle table'));
  expect(firstSlide.indexOf('Middle table')).toBeLessThan(firstSlide.indexOf('![[attachments/image2.png]]'));
  expect(firstSlide.indexOf('![[attachments/image2.png]]')).toBeLessThan(firstSlide.indexOf('After image'));
  expect(markdown.indexOf('Second slide without images')).toBeGreaterThan(markdown.indexOf('## Slide 2'));
  expect(markdown).not.toContain('## 附件圖片');
  await expect(page.locator('#imageCount')).toHaveText('2');
});

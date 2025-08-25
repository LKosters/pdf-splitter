const { PDFDocument } = require('pdf-lib');
const fs = require('fs-extra');
const path = require('path');

const INPUT_FOLDER = 'in';
const OUTPUT_FOLDER = 'out';

async function splitPDF(inputPath, outputPath) {
    try {
        const pdfBytes = await fs.readFile(inputPath);
        const pdfDoc = await PDFDocument.load(pdfBytes);
        const pageCount = pdfDoc.getPageCount();

        console.log(`Processing: ${path.basename(inputPath)} (${pageCount} pages)`);

        for (let i = 0; i < pageCount; i++) {
            const newPdfDoc = await PDFDocument.create();
            const [copiedPage] = await newPdfDoc.copyPages(pdfDoc, [i]);
            newPdfDoc.addPage(copiedPage);

            const newPdfBytes = await newPdfDoc.save();
            const outputFileName = `${path.parse(inputPath).name}_page_${i + 1}.pdf`;
            const outputFilePath = path.join(outputPath, outputFileName);

            await fs.writeFile(outputFilePath, newPdfBytes);
            console.log(`Created: ${outputFileName}`);
        }
    } catch (error) {
        console.error(`Error processing ${inputPath}:`, error.message);
    }
}

async function processAllPDFs() {
    try {
        await fs.ensureDir(INPUT_FOLDER);
        await fs.ensureDir(OUTPUT_FOLDER);

        const files = await fs.readdir(INPUT_FOLDER);
        const pdfFiles = files.filter(file => path.extname(file).toLowerCase() === '.pdf');

        if (pdfFiles.length === 0) {
            console.log('No PDF files found in the "in" folder.');
            console.log('Please place PDF files in the "in" folder and run the script again.');
            return;
        }

        console.log(`Found ${pdfFiles.length} PDF file(s) to process:`);
        pdfFiles.forEach(file => console.log(`- ${file}`));
        console.log('');

        for (const pdfFile of pdfFiles) {
            const inputPath = path.join(INPUT_FOLDER, pdfFile);
            await splitPDF(inputPath, OUTPUT_FOLDER);
            console.log('');
        }

        console.log('PDF splitting completed! Check the "out" folder for individual page files.');
    } catch (error) {
        console.error('Error:', error.message);
    }
}

processAllPDFs();

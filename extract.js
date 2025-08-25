const { PDFDocument } = require('pdf-lib');
const fs = require('fs-extra');
const path = require('path');
const readline = require('readline');

const INPUT_FOLDER = 'in';
const OUTPUT_FOLDER = 'out';

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

function question(prompt) {
    return new Promise((resolve) => {
        rl.question(prompt, resolve);
    });
}

async function extractPDFPages(inputPath, outputPath, startPage, endPage) {
    try {
        const pdfBytes = await fs.readFile(inputPath);
        const pdfDoc = await PDFDocument.load(pdfBytes);
        const pageCount = pdfDoc.getPageCount();

        if (startPage < 1 || endPage > pageCount || startPage > endPage) {
            console.error(`Invalid page range. PDF has ${pageCount} pages.`);
            return;
        }

        const newPdfDoc = await PDFDocument.create();
        const pagesToCopy = [];
        
        for (let i = startPage - 1; i < endPage; i++) {
            pagesToCopy.push(i);
        }

        const copiedPages = await newPdfDoc.copyPages(pdfDoc, pagesToCopy);
        copiedPages.forEach(page => newPdfDoc.addPage(page));

        const newPdfBytes = await newPdfDoc.save();
        const outputFileName = `${path.parse(inputPath).name}_pages_${startPage}-${endPage}.pdf`;
        const outputFilePath = path.join(outputPath, outputFileName);

        await fs.writeFile(outputFilePath, newPdfBytes);
        console.log(`Created: ${outputFileName} (pages ${startPage}-${endPage})`);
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
            rl.close();
            return;
        }

        console.log(`Found ${pdfFiles.length} PDF file(s) to process:`);
        pdfFiles.forEach((file, index) => console.log(`${index + 1}. ${file}`));
        console.log('');

        for (const pdfFile of pdfFiles) {
            const inputPath = path.join(INPUT_FOLDER, pdfFile);
            const pdfBytes = await fs.readFile(inputPath);
            const pdfDoc = await PDFDocument.load(pdfBytes);
            const pageCount = pdfDoc.getPageCount();

            console.log(`\nFile: ${pdfFile} (${pageCount} pages)`);
            
            const startPageStr = await question(`Enter start page (1-${pageCount}): `);
            const endPageStr = await question(`Enter end page (${startPageStr}-${pageCount}): `);
            
            const startPage = parseInt(startPageStr);
            const endPage = parseInt(endPageStr);

            if (isNaN(startPage) || isNaN(endPage)) {
                console.log('Invalid page numbers. Skipping this file.');
                continue;
            }

            await extractPDFPages(inputPath, OUTPUT_FOLDER, startPage, endPage);
        }

        console.log('\nPDF extraction completed! Check the "out" folder for extracted page files.');
        rl.close();
    } catch (error) {
        console.error('Error:', error.message);
        rl.close();
    }
}

processAllPDFs();

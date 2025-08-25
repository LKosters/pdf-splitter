# PDF Splitter

A Node.js script that splits PDF files into individual pages, creating separate PDF files for each page.

## Installation

1. Install dependencies:
```bash
npm install
```

## Usage

### Split all pages into individual files:
1. Place your PDF files in the `in` folder
2. Run the script:
```bash
npm start
```
3. Individual page PDFs will be created in the `out` folder

### Extract specific page ranges:
1. Place your PDF files in the `in` folder
2. Run the extract script:
```bash
npm run extract
```
3. Follow the prompts to specify page ranges for each PDF
4. Extracted page ranges will be created in the `out` folder

## Features

- **Split all pages**: Processes all PDF files in the input folder and creates individual PDF files for each page
- **Extract page ranges**: Interactive prompts to specify which pages to extract from each PDF
- Maintains original PDF quality
- Automatic folder creation
- Progress logging

## File Structure

```
pdfsplitter/
├── in/          # Place PDF files here
├── out/         # Individual page PDFs will be created here
├── index.js     # Main script
├── package.json # Dependencies
└── README.md    # This file
```

## Output

### Split all pages:
Each page will be saved as a separate PDF file with the naming format:
`{original_filename}_page_{page_number}.pdf`

For example, if you have a file called `document.pdf` with 3 pages, you'll get:
- `document_page_1.pdf`
- `document_page_2.pdf`
- `document_page_3.pdf`

### Extract page ranges:
Page ranges will be saved with the naming format:
`{original_filename}_pages_{start_page}-{end_page}.pdf`

For example, if you extract pages 2-4 from `document.pdf`, you'll get:
- `document_pages_2-4.pdf`

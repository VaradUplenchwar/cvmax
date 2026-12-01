import mammoth from 'mammoth';

export async function extractTextFromDocx(file: File): Promise<{ text: string }> {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  const text = (result.value ?? '').trim();

  if (text.replace(/[^A-Za-z0-9]/g, '').length < 15) {
    throw new Error(
      'Could not extract readable text from this DOCX file. Please verify the document is not empty or image-only, or paste your resume text manually.',
    );
  }

  return { text };
}

export async function extractTextFromTxt(file: File): Promise<{ text: string }> {
  const text = (await file.text()).trim();
  if (!text) {
    throw new Error('The uploaded text file is empty.');
  }
  return { text };
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

// We import pdf.js, the tool that knows how to read words out of a PDF file.
import * as pdfjsLib from "pdfjs-dist";

// pdf.js needs a helper "worker" to do its reading. We point it at the
// matching worker file served from a CDN (a public file host). Using the
// library's own version number keeps the worker and library in sync.
pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

// This is a CLIENT component ("use client") because it needs clicks,
// file uploads, and state -- just like your Agent component.
// It receives userId as a prop from the server page that wraps it.
const ResumeUpload = ({ userId }: { userId: string }) => {
    const router = useRouter();

    // Three notepads (state), same idea you learned in Agent:
    const [resumeText, setResumeText] = useState("");   // the words pulled from the PDF
    const [fileName, setFileName] = useState("");        // the uploaded file's name, to show the user
    const [isLoading, setIsLoading] = useState(false);   // are we busy? (disables the button)

    // STEP 1: when the user picks a PDF, pull the text out of it.
    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        if (file.type !== "application/pdf") {
            toast.error("Please upload a PDF file.");
            return;
        }

        try {
            setFileName(file.name);

            // Turn the file into raw bytes that pdf.js can read.
            const arrayBuffer = await file.arrayBuffer();
            const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

            // A PDF has pages. We loop through every page and collect its text.
            let fullText = "";
            for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
                const page = await pdf.getPage(pageNum);
                const content = await page.getTextContent();
                const pageText = content.items
                    .map((item: any) => item.str)
                    .join(" ");
                fullText += pageText + "\n";
            }

            setResumeText(fullText);
            toast.success("Resume read successfully!");
        } catch (error) {
            console.error("Could not read PDF:", error);
            toast.error("Sorry, we couldn't read that PDF. Try another file.");
        }
    };

    // STEP 2: send the extracted text to our new server route, which asks
    // Gemini to write questions and files the interview.
    const handleGenerate = async () => {
        if (!resumeText) {
            toast.error("Please upload a resume first.");
            return;
        }

        setIsLoading(true);
        try {
            const response = await fetch("/api/vapi/resume", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    resumeText: resumeText,
                    amount: 5,
                    userid: userId,
                }),
            });

            const data = await response.json();

            if (data.success) {
                toast.success("Your resume interview is ready!");
                // Send the user straight into taking their new interview.
                router.push(`/interview/${data.interviewId}`);
            } else {
                toast.error(data.error || "Something went wrong.");
            }
        } catch (error) {
            console.error("Generate error:", error);
            toast.error("Something went wrong generating your interview.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <section className="flex flex-col gap-6 mt-8 max-w-xl">
            <h2>Start an Interview from your Resume</h2>
            <p className="text-lg">
                Upload your resume as a PDF. We&apos;ll read it and create interview
                questions based on your skills, projects, and experience.
            </p>

            <div className="flex flex-row gap-3 max-sm:flex-col">
                <label className="btn-primary cursor-pointer w-52 h-12 flex items-center justify-center rounded-full text-center text-base font-semibold">
                    {fileName ? "PDF Selected" : "Choose PDF resume"}
                    <input
                        type="file"
                        accept="application/pdf"
                        className="hidden"
                        onChange={handleFileChange}
                    />
                </label>

                <Button
                    onClick={handleGenerate}
                    disabled={!resumeText || isLoading}
                    className="btn-primary w-52 h-12 flex items-center justify-center rounded-full text-base font-semibold disabled:opacity-100"
                >
                    {isLoading ? "Generating..." : "Generate Interview"}
                </Button>
            </div>
        </section>
    );
};

export default ResumeUpload;

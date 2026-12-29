"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import * as pdfjsLib from "pdfjs-dist";

pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.mjs`;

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
        <section className="card-cta flex flex-col md:flex-row items-center gap-8 px-6 sm:px-10 lg:px-16 py-8 lg:py-10 mt-8 overflow-hidden rounded-3xl">
            <div className="flex flex-col gap-6 max-w-lg text-center md:text-left items-center md:items-start">
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold">
                    Start an Interview from your Resume
                </h2>
                <p className="text-base sm:text-lg">
                    Upload your resume as a PDF. We&apos;ll read it and create
                    interview questions based on your skills, projects, and experience.
                </p>
                
                {/* Buttons: stacked & full-width on mobile, side-by-side from sm up */}
                <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                    <label className="btn-primary cursor-pointer w-full sm:w-52 h-12 flex items-center justify-center rounded-full text-center text-base font-semibold">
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
                        className="btn-primary w-full sm:w-52 h-12 flex items-center justify-center rounded-full text-base font-semibold disabled:opacity-100"
                    >
                        {isLoading ? "Generating..." : "Generate Interview"}
                    </Button>
                </div>
                {!resumeText && (
                    <p className="text-sm text-light-400">
                        Please upload a PDF resume to enable interview generation.
                    </p>
                )}

                {fileName && (
                    <p className="text-sm text-light-400 truncate max-w-full">
                        Selected: {fileName}
                    </p>
                )}
            </div>

            {/* Resume-themed illustration: hidden on phones, scales on larger screens */}
            {/* Robot image: hidden on phones, scales within its space on larger screens */}
            <Image
                src="/image.png"
                alt="robot"
                width={400}
                height={400}
                className="hidden md:block w-40 lg:w-80 max-w-full h-auto object-contain shrink"
            />
        </section>
    );
};

export default ResumeUpload;

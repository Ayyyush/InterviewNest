// import dayjs from "dayjs";
// import Link from "next/link";
// import Image from "next/image";
// import { redirect } from "next/navigation";

// import {
//     getFeedbackByInterviewId,
//     getInterviewById,
// } from "@/lib/actions/general.action";
// import { Button } from "@/components/ui/button";
// import { getCurrentUser } from "@/lib/actions/auth.action";

// const Feedback = async ({ params }: RouteParams) => {
//     const { id } = await params;
//     const user = await getCurrentUser();

//     const interview = await getInterviewById(id);
//     if (!interview) redirect("/");

//     const feedback = await getFeedbackByInterviewId({
//         interviewId: id,
//         userId: user?.id!,
//     });

//     return (
//         <section className="section-feedback">
//             <div className="flex flex-row justify-center">
//                 <h1 className="text-4xl font-semibold">
//                     Feedback on the Interview -{" "}
//                     <span className="capitalize">{interview.role}</span> Interview
//                 </h1>
//             </div>

//             <div className="flex flex-row justify-center ">
//                 <div className="flex flex-row gap-5">
//                     {/* Overall Impression */}
//                     <div className="flex flex-row gap-2 items-center">
//                         <Image src="/star.svg" width={22} height={22} alt="star" />
//                         <p>
//                             Overall Impression:{" "}
//                             <span className="text-primary-200 font-bold">
//                 {feedback?.totalScore}
//               </span>
//                             /100
//                         </p>
//                     </div>

//                     {/* Date */}
//                     <div className="flex flex-row gap-2">
//                         <Image src="/calendar.svg" width={22} height={22} alt="calendar" />
//                         <p>
//                             {feedback?.createdAt
//                                 ? dayjs(feedback.createdAt).format("MMM D, YYYY h:mm A")
//                                 : "N/A"}
//                         </p>
//                     </div>
//                 </div>
//             </div>

//             <hr />

//             <p>{feedback?.finalAssessment}</p>

//             {/* Interview Breakdown */}
//             <div className="flex flex-col gap-4">
//                 <h2>Breakdown of the Interview:</h2>
//                 {feedback?.categoryScores?.map((category, index) => (
//                     <div key={index}>
//                         <p className="font-bold">
//                             {index + 1}. {category.name} ({category.score}/100)
//                         </p>
//                         <p>{category.comment}</p>
//                     </div>
//                 ))}
//             </div>

//             <div className="flex flex-col gap-3">
//                 <h3>Strengths</h3>
//                 <ul>
//                     {feedback?.strengths?.map((strength, index) => (
//                         <li key={index}>{strength}</li>
//                     ))}
//                 </ul>
//             </div>

//             <div className="flex flex-col gap-3">
//                 <h3>Areas for Improvement</h3>
//                 <ul>
//                     {feedback?.areasForImprovement?.map((area, index) => (
//                         <li key={index}>{area}</li>
//                     ))}
//                 </ul>
//             </div>

//             <div className="buttons">
//                 <Button className="btn-secondary flex-1">
//                     <Link href="/" className="flex w-full justify-center">
//                         <p className="text-sm font-semibold text-primary-200 text-center">
//                             Back to dashboard
//                         </p>
//                     </Link>
//                 </Button>

//                 <Button className="btn-primary flex-1">
//                     <Link
//                         href={`/interview/${id}`}
//                         className="flex w-full justify-center"
//                     >
//                         <p className="text-sm font-semibold text-black text-center">
//                             Retake Interview
//                         </p>
//                     </Link>
//                 </Button>
//             </div>
//         </section>
//     );
// };

// export default Feedback;


import dayjs from "dayjs";
import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";

import {
    getFeedbackByInterviewId,
    getInterviewById,
    getFeedbacksByUserId,
    getInterviewsByIds,
} from "@/lib/actions/general.action";
import { Button } from "@/components/ui/button";
import { getCurrentUser } from "@/lib/actions/auth.action";
import ProgressDashboard from "@/components/ProgressDashboard";

const Feedback = async ({ params }: RouteParams) => {
    const { id } = await params;
    const user = await getCurrentUser();

    const interview = await getInterviewById(id);
    if (!interview) redirect("/");

    const feedback = await getFeedbackByInterviewId({
        interviewId: id,
        userId: user?.id!,
    });

    // All feedback for this user, for the progress charts.
    const allFeedbacks = (await getFeedbacksByUserId(user?.id!)) ?? [];

    // Join interview role onto each feedback for nicer bar labels.
    const interviewMap = await getInterviewsByIds(
        allFeedbacks.map((f) => f.interviewId)
    );
    const enriched = allFeedbacks.map((f) => ({
        ...f,
        role: interviewMap[f.interviewId]?.role,
    }));

    return (
        <section className="section-feedback max-w-5xl mx-auto px-4">
            {/* ---------- HEADER ---------- */}
            <div className="flex flex-col items-center gap-2 text-center">
                <h1 className="text-3xl font-semibold sm:text-4xl">
                    Feedback —{" "}
                    <span className="capitalize text-primary-200">
                        {interview.role}
                    </span>
                </h1>
                <div className="flex flex-wrap justify-center gap-5 text-light-100">
                    <span className="flex items-center gap-2">
                        <Image src="/star.svg" width={20} height={20} alt="star" />
                        Overall:{" "}
                        <b className="text-primary-200">{feedback?.totalScore}</b>/100
                    </span>
                    <span className="flex items-center gap-2">
                        <Image src="/calendar.svg" width={20} height={20} alt="cal" />
                        {feedback?.createdAt
                            ? dayjs(feedback.createdAt).format("MMM D, YYYY h:mm A")
                            : "N/A"}
                    </span>
                </div>
            </div>

            {/* ---------- PROGRESS DASHBOARD ---------- */}
            <div className="mt-8">
                <h2 className="mb-4 text-xl font-semibold">Your Progress</h2>
                <ProgressDashboard feedbacks={enriched} />
            </div>

            {/* ---------- THIS INTERVIEW'S DETAIL ---------- */}
            <div className="mt-10">
                <h2 className="mb-3 text-xl font-semibold">This Interview</h2>
                <p className="text-light-100">{feedback?.finalAssessment}</p>

                <div className="mt-6 flex flex-col gap-4">
                    <h3 className="font-semibold">Breakdown</h3>
                    {feedback?.categoryScores?.map((category, index) => (
                        <div
                            key={index}
                            className="rounded-xl border border-light-800/40 bg-dark-200 p-4"
                        >
                            <div className="flex items-center justify-between">
                                <p className="font-bold">
                                    {index + 1}. {category.name}
                                </p>
                                <span className="text-primary-200 font-bold">
                                    {category.score}/100
                                </span>
                            </div>
                            {/* progress bar */}
                            <div className="mt-2 h-2 w-full rounded-full bg-dark-300">
                                <div
                                    className="h-2 rounded-full bg-primary-200"
                                    style={{ width: `${category.score}%` }}
                                />
                            </div>
                            <p className="mt-2 text-sm text-light-400">
                                {category.comment}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <div>
                        <h3 className="mb-2 font-semibold text-success-200">
                            Strengths
                        </h3>
                        <ul className="list-disc pl-5 text-light-100">
                            {feedback?.strengths?.map((s, i) => (
                                <li key={i}>{s}</li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <h3 className="mb-2 font-semibold text-destructive-100">
                            Areas for Improvement
                        </h3>
                        <ul className="list-disc pl-5 text-light-100">
                            {feedback?.areasForImprovement?.map((a, i) => (
                                <li key={i}>{a}</li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>

            {/* ---------- ACTIONS ---------- */}
            <div className="buttons mt-10 flex flex-col gap-3 sm:flex-row">
                <Button className="btn-secondary flex-1">
                    <Link href="/" className="flex w-full justify-center">
                        <p className="text-sm font-semibold text-primary-200">
                            Back to dashboard
                        </p>
                    </Link>
                </Button>
                <Button className="btn-primary flex-1">
                    <Link
                        href={`/interview/${id}`}
                        className="flex w-full justify-center"
                    >
                        <p className="text-sm font-semibold text-black">
                            Retake Interview
                        </p>
                    </Link>
                </Button>
            </div>
        </section>
    );
};

export default Feedback;
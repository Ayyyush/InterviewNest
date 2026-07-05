// import Link from "next/link";
// import Image from "next/image";

// import { Button } from "@/components/ui/button";
// import InterviewCard from "@/components/InterviewCard";

// import { getCurrentUser } from "@/lib/actions/auth.action";
// import {
//   getInterviewsByUserId,
//   getLatestInterviews,
// } from "@/lib/actions/general.action";

// import { redirect } from "next/navigation";

// // import ResumeUpload from "@/components/ResumeUpload";
// // import { getCurrentUser } from "@/lib/actions/auth.action";




// async function Home() {
//   const user = await getCurrentUser();



//     const [userInterviews, allInterview] = await Promise.all([
//     getInterviewsByUserId(user?.id!),
//     getLatestInterviews({ userId: user?.id! }),
//   ]);

//   const hasPastInterviews = userInterviews?.length! > 0;
//   const hasUpcomingInterviews = allInterview?.length! > 0;

//   return (
//       <>
//         <section className="card-cta">
//           <div className="flex flex-col gap-6 max-w-lg">
//             <h2>Get Interview-Ready with AI-Powered Practice & Feedback</h2>
//             <p className="text-lg">
//               Practice real interview questions & get instant feedback
//             </p>

//             {/* <Button asChild className="btn-primary max-sm:w-full">
//               <Link href="/interview">Start an Interview</Link>
//             </Button> */}
//             {/* <div className="flex flex-col gap-3 max-sm:w-full">
//               <Button asChild className="btn-primary max-sm:w-full">
//                 <Link href="/interview">Start an Interview</Link>
//               </Button>
 
//               <Button asChild className="btn-secondary max-sm:w-full">
//                 <Link href="/interview/resume">Start an Interview with Resume</Link>
//               </Button>
//             </div> */}
//             <div className="flex flex-row gap-3 max-sm:flex-col">
//               <Button asChild className="btn-primary">
//                 <Link href="/interview">Start an Interview</Link>
//               </Button>

//               <Button asChild className="btn-primary">
//                 <Link href="/interview/resume">Start an Interview with Resume</Link>
//               </Button>
//             </div>
//           </div>
            

//           <Image
//               src="/image.png"
//               alt="robot"
//               width={400}
//               height={400}
//               className="max-sm:hidden"
//           />
//         </section>

//         <section className="flex flex-col gap-6 mt-8">
//           <h2>Your Interviews</h2>

//           <div className="interviews-section">
//             {hasPastInterviews ? (
//                 userInterviews?.map((interview) => (
//                     <InterviewCard
//                         key={interview.id}
//                         userId={user?.id}
//                         interviewId={interview.id}
//                         role={interview.role}
//                         type={interview.type}
//                         techstack={interview.techstack}
//                         createdAt={interview.createdAt}
//                     />
//                 ))
//             ) : (
//                 <p>You haven&apos;t taken any interviews yet</p>
//             )}
//           </div>
//         </section>

//         <section className="flex flex-col gap-6 mt-8">
//           <h2>Take Interviews</h2>

//           <div className="interviews-section">
//             {hasUpcomingInterviews ? (
//                 allInterview?.map((interview) => (
//                     <InterviewCard
//                         key={interview.id}
//                         userId={user?.id}
//                         interviewId={interview.id}
//                         role={interview.role}
//                         type={interview.type}
//                         techstack={interview.techstack}
//                         createdAt={interview.createdAt}
//                     />
//                 ))
//             ) : (
//                 <p>There are no interviews available</p>
//             )}
//           </div>
//         </section>
//       </>
//   );
// }


// export default Home;

import Link from "next/link";
import Image from "next/image";

import { Button } from "@/components/ui/button";
import InterviewCard from "@/components/InterviewCard";

import { getCurrentUser } from "@/lib/actions/auth.action";
import {
  getInterviewsByUserId,
  getLatestInterviews,
} from "@/lib/actions/general.action";

async function Home() {
  const user = await getCurrentUser();

  const [userInterviews, allInterview] = await Promise.all([
    getInterviewsByUserId(user?.id!),
    getLatestInterviews({ userId: user?.id! }),
  ]);

  const hasPastInterviews = userInterviews?.length! > 0;
  const hasUpcomingInterviews = allInterview?.length! > 0;

  return (
    <>
      {/* HERO: stacks vertically on mobile, side-by-side from md up */}
      <section className="card-cta flex flex-col md:flex-row items-center gap-8 px-4 sm:px-6 py-8">
        <div className="flex flex-col gap-6 max-w-lg text-center md:text-left">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold">
            Get Interview-Ready with AI-Powered Practice & Feedback
          </h2>
          <p className="text-base sm:text-lg">
            Practice real interview questions & get instant feedback
          </p>

          {/* Buttons: stacked & full-width on mobile, side-by-side from sm up */}
          <div className="flex flex-col sm:flex-row gap-3 w-full">
            <Button asChild className="btn-primary w-full sm:w-auto">
              <Link href="/interview">Start an Interview</Link>
            </Button>

            <Button asChild className="btn-primary w-full sm:w-auto">
              <Link href="/interview/resume">Start an Interview with Resume</Link>
            </Button>
          </div>
        </div>

        {/* Image: hidden on small phones, scales up on larger screens */}
        <Image
          src="/image.png"
          alt="robot"
          width={400}
          height={400}
          className="hidden sm:block w-48 md:w-72 lg:w-96 h-auto"
        />
      </section>

      {/* YOUR INTERVIEWS */}
      <section className="flex flex-col gap-6 mt-8 px-4 sm:px-6">
        <h2 className="text-xl sm:text-2xl font-bold">Your Interviews</h2>

        <div className="interviews-section flex flex-wrap gap-4 justify-center sm:justify-start">
          {hasPastInterviews ? (
            userInterviews?.map((interview) => (
              <InterviewCard
                key={interview.id}
                userId={user?.id}
                interviewId={interview.id}
                role={interview.role}
                type={interview.type}
                techstack={interview.techstack}
                createdAt={interview.createdAt}
              />
            ))
          ) : (
            <p>You haven&apos;t taken any interviews yet</p>
          )}
        </div>
      </section>

      {/* TAKE INTERVIEWS */}
      <section className="flex flex-col gap-6 mt-8 px-4 sm:px-6">
        <h2 className="text-xl sm:text-2xl font-bold">Take Interviews</h2>

        <div className="interviews-section flex flex-wrap gap-4 justify-center sm:justify-start">
          {hasUpcomingInterviews ? (
            allInterview?.map((interview) => (
              <InterviewCard
                key={interview.id}
                userId={user?.id}
                interviewId={interview.id}
                role={interview.role}
                type={interview.type}
                techstack={interview.techstack}
                createdAt={interview.createdAt}
              />
            ))
          ) : (
            <p>There are no interviews available</p>
          )}
        </div>
      </section>
    </>
  );
}

export default Home;
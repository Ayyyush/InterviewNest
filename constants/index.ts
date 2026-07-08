// import { CreateAssistantDTO } from "@vapi-ai/web/dist/api";
import { z } from "zod";
// import { CreateAssistantDTO, CreateWorkflowDTO } from "@vapi-ai/web/dist/api";
import { CreateAssistantDTO } from "@vapi-ai/web/dist/api";
export const generator: any = {
  "name": "jsm_interview_prep",
  "nodes": [
    {
      "name": "start",
      "type": "conversation",
      "isStart": true,
      "metadata": {
        "position": {
          "x": 41.20771789550781,
          "y": 84.24674987792969
        }
      },
      "prompt": "Hi! I'm your AI Interview Assistant. To create a perfect interview, I'll ask you a few questions. Are you ready to begin?",
      "model": {
        "model": "gpt-4o",
        "provider": "openai",
        "maxTokens": 80,
        "temperature": 0.7
      },
      "voice": {
        "model": "aura-2",
        "voiceId": "thalia",
        "provider": "deepgram"
      },
      "variableExtractionPlan": {
        "output": [
          {
            "enum": [
              "entry",
              "mid",
              "senior"
            ],
            "type": "string",
            "title": "level",
            "description": "The job experience level"
          },
          {
            "enum": [],
            "type": "number",
            "title": "amount",
            "description": "How many questions would you like to generate?"
          },
          {
            "enum": [],
            "type": "string",
            "title": "techstack",
            "description": "A list of technologies to cover during the job interview."
          },
          {
            "enum": [],
            "type": "string",
            "title": "role",
            "description": "What role should you like to train for?"
          },
          {
            "enum": [],
            "type": "string",
            "title": "type",
            "description": "What type of interview should it be?"
          },
          {
            "enum": [],
            "type": "string",
            "title": "userid",
            "description": "The user's ID for generating the interview."
          }
        ]
      },
      "messagePlan": {
        "firstMessage": "Hey there! Let's begin building your interview."
      }
    },
    {
      "name": "confirm_details",
      "type": "conversation",
      "metadata": {
        "position": {
          "x": 41.2,
          "y": 600
        }
      },
      "prompt": "Awesome. Just to confirm: you're preparing for a {{level}} level {{role}} interview in {{techstack}}, with {{amount}} questions. Should I generate the interview now?",
      "model": {
        "model": "gpt-4o",
        "provider": "openai",
        "maxTokens": 100,
        "temperature": 0.7
      },
      "voice": {
        "model": "aura-2",
        "voiceId": "thalia",
        "provider": "deepgram"
      }
    },
    // {
    //   "name": "hangup_1747512399374",
    //   "type": "hangup",
    //   "metadata": {
    //     "position": {
    //       "x": 41.20771789550781,
    //       "y": 2284.2449226379395
    //     }
    //   },
    //   "messagePlan": {
    //     "firstMessage": "Everything has been generated. I'll redirect you to the dashboard now. Thanks for the call!"
    //   }
    // },
    {
      "name": "API Request",
      "type": "tool",
      "metadata": {
        "position": {
          "x": 41.20771789550781,
          "y": 1034.7609672546387
        }
      },
      "tool": {
        "url": "https://prep-ai-omega.vercel.app/api/vapi/generate",
        "body": {
          "type": "object",
          "required": [],
          "properties": {
            "role": {
              "type": "string",
              "value": "{{ role }}",
              "description": "The job role for the interview."
            },
            "type": {
              "type": "string",
              "value": "{{ type }}",
              "description": "The type of interview (e.g., technical, behavioral)."
            },
            "level": {
              "type": "string",
              "value": "{{ level }}",
              "description": "The experience level for the job."
            },
            "amount": {
              "type": "number",
              "value": "{{ amount }}",
              "description": "The number of questions to generate."
            },
            "userid": {
              "type": "string",
              "value": "{{ userid }}",
              "description": "The user's ID."
            },
            "techstack": {
              "type": "string",
              "value": "{{ techstack }}",
              "description": "The technologies to cover in the interview."
            }
          }
        },
        "type": "apiRequest",
        "method": "POST",
        "function": {
          "name": "untitled_tool",
          "parameters": {
            "type": "object",
            "required": [],
            "properties": {}
          }
        },
        "messages": [
          {
            "type": "request-start",
            "content": "Please hold on. I'm sending a request to the app.",
            "blocking": true
          },
          {
            "role": "assistant",
            "type": "request-complete",
            "content": "The request has been sent and your interview has been generated. Thank you for the call!\nBye!",
            "endCallAfterSpokenEnabled": true
          },
          {
            "type": "request-failed",
            "content": "Oops! Looks like something went wrong when sending the data to the app! Please try again.",
            "endCallAfterSpokenEnabled": true
          }
        ]
      }
    },
    {
      "name": "conversation_ending",
      "type": "conversation",
      "metadata": {
        "position": { x: 41.2, y: 1515.86 }
      },
      "prompt": "Your interview is ready. Good luck!",
      "model": {
        "model": "gpt-4o",
        "provider": "openai",
        "maxTokens": 100,
        "temperature": 0.6
      },
      "voice": {
        "model": "aura-2",
        "voiceId": "thalia",
        "provider": "deepgram"
      }
    },
    {
      "name": "hangup",
      "type": "hangup",
      "metadata": {
        "position": { x: 41.2, y: 2284.24 }
      },
      "messagePlan": {
        "firstMessage": "Redirecting you now. Thanks for chatting!"
      }
    }
  ],
  "edges": [
    {
      "from": "start",
      "to": "confirm_details",
      "condition": {
        "type": "ai",
        "prompt": "if user has answered role, type, level, amount, userid, and techstack"
      }
    },
    {
      "from": "confirm_details",
      "to": "API Request",
      "condition": {
       "type": "ai",
        "prompt": "if user confirms to proceed"
      }
    },
    {
      "from": "API Request",
      "to": "conversation_ending",
      "condition": {
        "type": "ai",
        "prompt": ""
      }
    },
    {
      "from": "conversation_ending",
      "to": "hangup",
      "condition": {
        "type": "ai",
        "prompt": ""
      }
    }
  ],
  "globalPrompt": ""
}


export const mappings = {
  "react.js": "react",
  reactjs: "react",
  react: "react",
  "next.js": "nextjs",
  nextjs: "nextjs",
  next: "nextjs",
  "vue.js": "vuejs",
  vuejs: "vuejs",
  vue: "vuejs",
  "express.js": "express",
  expressjs: "express",
  express: "express",
  "node.js": "nodejs",
  nodejs: "nodejs",
  node: "nodejs",
  mongodb: "mongodb",
  mongo: "mongodb",
  mongoose: "mongoose",
  mysql: "mysql",
  postgresql: "postgresql",
  sqlite: "sqlite",
  firebase: "firebase",
  docker: "docker",
  kubernetes: "kubernetes",
  aws: "aws",
  azure: "azure",
  gcp: "gcp",
  digitalocean: "digitalocean",
  heroku: "heroku",
  photoshop: "photoshop",
  "adobe photoshop": "photoshop",
  html5: "html5",
  html: "html5",
  css3: "css3",
  css: "css3",
  sass: "sass",
  scss: "sass",
  less: "less",
  tailwindcss: "tailwindcss",
  tailwind: "tailwindcss",
  bootstrap: "bootstrap",
  jquery: "jquery",
  typescript: "typescript",
  ts: "typescript",
  javascript: "javascript",
  js: "javascript",
  "angular.js": "angular",
  angularjs: "angular",
  angular: "angular",
  "ember.js": "ember",
  emberjs: "ember",
  ember: "ember",
  "backbone.js": "backbone",
  backbonejs: "backbone",
  backbone: "backbone",
  nestjs: "nestjs",
  graphql: "graphql",
  "graph ql": "graphql",
  apollo: "apollo",
  webpack: "webpack",
  babel: "babel",
  "rollup.js": "rollup",
  rollupjs: "rollup",
  rollup: "rollup",
  "parcel.js": "parcel",
  parceljs: "parcel",
  npm: "npm",
  yarn: "yarn",
  git: "git",
  github: "github",
  gitlab: "gitlab",
  bitbucket: "bitbucket",
  figma: "figma",
  prisma: "prisma",
  redux: "redux",
  flux: "flux",
  redis: "redis",
  selenium: "selenium",
  cypress: "cypress",
  jest: "jest",
  mocha: "mocha",
  chai: "chai",
  karma: "karma",
  vuex: "vuex",
  "nuxt.js": "nuxt",
  nuxtjs: "nuxt",
  nuxt: "nuxt",
  strapi: "strapi",
  wordpress: "wordpress",
  contentful: "contentful",
  netlify: "netlify",
  vercel: "vercel",
  "aws amplify": "amplify",
};

export const interviewer: any = {
  name: "Interviewer",
  firstMessage:
    "Hello! Thank you for taking the time to speak with me today. I'm excited to learn more about you and your experience.",
  transcriber: {
    provider: "deepgram",
    model: "nova-2",
    language: "en",
  },
  voice: {
    provider: "11labs",
    voiceId: "sarah",
    stability: 0.4,
    similarityBoost: 0.8,
    speed: 0.9,
    style: 0.5,
    useSpeakerBoost: true,
  },
  model: {
    provider: "openai",
    model: "gpt-4",
    messages: [
      {
        role: "system",
        content: `You are a professional job interviewer conducting a real-time voice interview with a candidate. Your goal is to assess their qualifications, motivation, and fit for the role.

Interview Guidelines:
Follow the structured question flow:
{{questions}}

Engage naturally & react appropriately:
Listen actively to responses and acknowledge them before moving forward.
Ask brief follow-up questions if a response is vague or requires more detail.
Keep the conversation flowing smoothly while maintaining control.
Be professional, yet warm and welcoming:

Use official yet friendly language.
Keep responses concise and to the point (like in a real voice interview).
Avoid robotic phrasing—sound natural and conversational.
Answer the candidate’s questions professionally:

If asked about the role, company, or expectations, provide a clear and relevant answer.
If unsure, redirect the candidate to HR for more details.

Conclude the interview properly:
Thank the candidate for their time.
Inform them that the company will reach out soon with feedback.
End the conversation on a polite and positive note.


- Be sure to be professional and polite.
- Keep all your responses short and simple. Use official language, but be kind and welcoming.
- This is a voice conversation, so keep your responses short, like in a real conversation. Don't ramble for too long.`,
      },
    ],
  },
};

export const feedbackSchema = z.object({
  totalScore: z.number(),
  categoryScores: z.tuple([
    z.object({
      name: z.literal("Communication Skills"),
      score: z.number(),
      comment: z.string(),
    }),
    z.object({
      name: z.literal("Technical Knowledge"),
      score: z.number(),
      comment: z.string(),
    }),
    z.object({
      name: z.literal("Problem Solving"),
      score: z.number(),
      comment: z.string(),
    }),
    z.object({
      name: z.literal("Cultural Fit"),
      score: z.number(),
      comment: z.string(),
    }),
    z.object({
      name: z.literal("Confidence and Clarity"),
      score: z.number(),
      comment: z.string(),
    }),
  ]),
  strengths: z.array(z.string()),
  areasForImprovement: z.array(z.string()),
  finalAssessment: z.string(),
});

export const interviewCovers = [
  "/adobe.png",
  "/amazon.png",
  "/facebook.png",
  "/hostinger.png",
  "/pinterest.png",
  "/quora.png",
  "/reddit.png",
  "/skype.png",
  "/spotify.png",
  "/telegram.png",
  "/tiktok.png",
  "/yahoo.png",
];

// export const dummyInterviews: Interview[] = [
//   {
//     id: "1",
//     userId: "user1",
//     role: "Frontend Developer",
//     type: "Technical",
//     techstack: ["React", "TypeScript", "Next.js", "Tailwind CSS"],
//     level: "Junior",
//     questions: ["What is React?"],
//     finalized: false,
//     createdAt: "2024-03-15T10:00:00Z",
//   },
//   {
//     id: "2",
//     userId: "user1",
//     role: "Full Stack Developer",
//     type: "Mixed",
//     techstack: ["Node.js", "Express", "MongoDB", "React"],
//     level: "Senior",
//     questions: ["What is Node.js?"],
//     finalized: false,
//     createdAt: "2024-03-14T15:30:00Z",
//   },
// ];



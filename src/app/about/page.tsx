import { Button } from "@/components/ui/button";
import { ChevronLeft, Home, Mail, Smile } from "lucide-react";
import Link from "next/link";

const Page = () => {
  const devId = "user_2ZIRRRajBpJNA7AWVOftSjo84gM";
  return (
    <div className="min-h-screen flex flex-col max-w-6xl items-center py-12 px-3 mx-auto">
      <h1 className="text-5xl md:text-7xl font-semibold tracking-tighter">
        About{" "}
        <span className="p-2 font-bold tracking-normal bg-clip-text text-transparent bg-gradient-to-tl from-violet-600 via-purple-700 to-fuchsia-400 logo">
          VibeRoom
        </span>
      </h1>
      <div className="max-w-prose w-full mt-4 rounded-md bg-gradient-to-br from-cyan-500 via-purple-600 to-purple-700 text-white p-4 md:p-6">
        <h2 className="text-lg viberoom font-semibold mont md:text-3xl">
          Our Promise 💫
        </h2>
        <p className="text-sm md:text-lg">
          - We don&#39;t store the IP address of anyone, so nobody can know who
          sent those messages. <br />
          - We keep the user data safe and secure.
          <br />
          - We don&#39;t sell your data to anyone.
          <br />
          - We don&#39;t use your data for any kind of advertisement.
          <br />
          - We don&#39;t send fake/bot-generated anonymous messages to you
          <br />
        </p>
      </div>
      <div className="max-w-prose w-full mt-4 rounded-md bg-gradient-to-tr from-blue-700 via-blue-800 to-gray-800 text-white p-4 md:p-6">
        <h2 className="text-lg viberoom font-semibold mont md:text-3xl">
          How its made ? ⚡
        </h2>
        <p className="text-sm md:text-lg">
          - The whole project is made with latest Next.JS 14 , a fullstack
          javascript framework. <br />
          - We have used Mongo DB as our database with Prisma ORM.
          <br />
          - Anonymous usage: current version removed third-party auth for a simpler experience.
          <br />
          - We used Tailwind as CSS framework and shadcn.ui as component
          library.
          <br />- We used some lucide-react icons too{" "}
          <Smile className="inline-flex" size={17} />
          <br />
        </p>
      </div>
      <div className="max-w-prose w-full mt-4 rounded-md bg-gradient-to-r from-slate-900 via-purple-900 to-slate-900 text-white p-4 md:p-6">
        <h2 className="text-lg viberoom font-semibold mont md:text-3xl">
          But, who made it ? 🤨
        </h2>
        <p className="text-sm md:text-lg">
          - Well, lets just keep that a secret for now XD.
          <br />
        </p>
      </div>
      <div className="max-w-prose w-full mt-4 rounded-md bg-gradient-to-br from-fuchsia-500 via-red-600 to-orange-400 text-white p-4 md:p-6">
        <h2 className="text-lg viberoom font-semibold mont md:text-3xl">
          Wanna Contact ? 📧
        </h2>
        <p className="text-sm md:text-lg">
          - For any queries, questions, recommendations , bug reports, you can
          reach out by opening or sharing a chat room code.
        </p>
      </div>
      <Button
        variant="secondary"
        className="sm:fixed top-10 left-20 underline"
        asChild
      >
        <Link href={"/"}>
          <ChevronLeft />
          Go Home
        </Link>
      </Button>
    </div>
  );
};

export default Page;

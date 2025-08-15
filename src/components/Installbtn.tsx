"use client";

import Image from "next/image";
import usePwa from "use-pwa";
import { Button } from "./ui/button";

const InstallBtn = ({ className }: { className?: string }) => {
  const { appinstalled, canInstallprompt, isLoading, showInstallPrompt } =
    usePwa();

  if (!canInstallprompt || appinstalled || isLoading) return null;

  return (
    <Button
      type="button"
      onClick={showInstallPrompt}
      variant={"outline"}
      className={className}
    >
      Install
      <Image
        src="/install.svg"
        alt="app"
        width={18}
        height={18}
        className="dark:invert ml-2"
      />
    </Button>
  );
};

export default InstallBtn;
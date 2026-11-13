import Image from "next/image";

export default function HeroIllustration() {
  const fadeIn =
    "transition-[opacity,translate] duration-700 ease-out-quart delay-200 starting:translate-y-2 starting:opacity-0 motion-reduce:starting:translate-y-0";
  const size = "h-auto w-full max-w-[18rem] sm:max-w-sm lg:max-w-[550px]";

  return (
    <div className="relative flex w-full flex-1 items-center justify-center p-4 lg:p-8">
      <div className={`dark:hidden ${fadeIn}`}>
        <Image
          src="/JobStressBlack.svg"
          alt="Illustration of a stressed JavaScript developer"
          width={550}
          height={550}
          className={size}
          priority
        />
      </div>
      <div className={`hidden dark:block ${fadeIn}`}>
        <Image
          src="/JobStressWhite.svg"
          alt="Illustration of a stressed JavaScript developer"
          width={550}
          height={550}
          className={size}
          priority
        />
      </div>
    </div>
  );
}

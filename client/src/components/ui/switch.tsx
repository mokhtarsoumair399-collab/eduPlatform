import * as SwitchPrimitive from "@radix-ui/react-switch";

export function Switch(props: SwitchPrimitive.SwitchProps) {
  return (
    <SwitchPrimitive.Root
      {...props}
      className="relative h-7 w-12 rounded-full border border-white/10 bg-white/10 data-[state=checked]:bg-mint"
    >
      <SwitchPrimitive.Thumb className="block h-5 w-5 translate-x-1 rounded-full bg-white transition-transform data-[state=checked]:translate-x-6" />
    </SwitchPrimitive.Root>
  );
}

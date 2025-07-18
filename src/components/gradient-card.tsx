import { cn } from "@/lib/utils";

export const GradientCard = ({ children, className }: { children: React.ReactNode; className?: string }) => (
    <div className={cn("rounded-xl bg-gradient-to-br from-primary/20 to-background p-px shadow-lg shadow-primary/10", className)}>
        {children}
    </div>
);

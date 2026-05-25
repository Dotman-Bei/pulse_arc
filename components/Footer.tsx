export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border mt-16">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-4 sm:h-14 sm:py-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-4">
        <span className="font-mono text-[10px] tracking-[1.5px] text-text-dim">
          © {year} PULSE
        </span>
        <span className="font-mono text-[10px] tracking-[2px] text-text-muted">
          VERIFY FIRST · EXECUTE SECOND
        </span>
      </div>
    </footer>
  );
}

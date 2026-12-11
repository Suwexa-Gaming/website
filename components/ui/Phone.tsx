type Props = {
  children: React.ReactNode;
  className?: string;
  /** Read out in place of the screen, when the screen shows something worth describing. */
  label?: string;
};

/**
 * A phone drawn in CSS: a dark body with a fine metal edge, a slim bezel and the screen inside. It is
 * plain on purpose, with no maker's shape or camera cut-out. Every measure is a share of its own
 * width, so it scales as one piece (see .phone in globals.css).
 */
export function Phone({ children, className = "", label }: Props) {
  return (
    <div className={`phone ${className}`} {...(label ? { role: "img", "aria-label": label } : {})}>
      <div className="phone-body">
        <div className="phone-screen">{children}</div>
      </div>
    </div>
  );
}

/** A partner's icon: an uploaded logo or link is shown as an image, anything else (an emoji) as text. */
export function PartnerLogo({ icon, name, size = "h-16" }: { icon: string | null; name: string; size?: string }) {
  if (!icon) return null;
  const isImage = /^(https?:\/\/|\/|data:image\/)/.test(icon);
  if (isImage) {
    // eslint-disable-next-line @next/next/no-img-element -- logos come from any host the admin chose
    return <img src={icon} alt={`${name} logo`} className={`${size} w-auto object-contain`} />;
  }
  return (
    <span className="text-4xl leading-none" role="img" aria-label={`${name} logo`}>
      {icon}
    </span>
  );
}

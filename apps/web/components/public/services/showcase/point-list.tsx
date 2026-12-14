/** What a service covers day to day, as large plain lines in two columns. */
export function PointList({ points }: { points: string[] }) {
  return (
    <ul className="grid gap-x-14 md:grid-cols-2">
      {points.map((point) => (
        <li
          key={point}
          className="headline border-t border-border py-6 text-[19px] leading-snug"
        >
          {point}
        </li>
      ))}
    </ul>
  );
}

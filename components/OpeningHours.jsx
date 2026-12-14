export default function OpeningHours({ hours }) {
  return <span className="nx-opening-hours">{hours.split('\n').filter(Boolean).map((line, index) => {
    const [time, ...description] = line.split(' Áp dụng ');
    return <span className="nx-opening-hours-row" key={index}><strong>{time}</strong>{description.length > 0 && <span>Áp dụng {description.join(' Áp dụng ')}</span>}</span>;
  })}</span>;
}

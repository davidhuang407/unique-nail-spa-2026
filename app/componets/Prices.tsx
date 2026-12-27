import type { Service } from '@/type'

export default function Prices({ services }: { services: Service[] }) {
  const unique = new Map(services.map(({ service, price, priceNote }) => [service.trim(), { price, priceNote }]))
  return (
    <dl className="price-list">
      {Array.from(unique, ([service, { price, priceNote }]) => (
        <div className="price-row" key={service}>
          <dt>{service}</dt>
          <dd className={priceNote ? 'has-note' : undefined}>
            {priceNote ?? String(price).split('-').map((amount) => '$' + amount).join('–')}
          </dd>
        </div>
      ))}
    </dl>
  )
}

import { content, deliveryOptions } from './content'
import { formatMoney } from './catalog'

export default function Footer() {
  return (
    <footer>
      <div className="footer-info">
        <details>
          <summary>{content.about}</summary>
          <p>{content.aboutText}</p>
        </details>
        <details>
          <summary>{content.shipping}</summary>
          <p>{content.rates}</p>
          {deliveryOptions.map(option => (
            <p key={option.id}>{option.label} · {formatMoney(option.cost)}</p>
          ))}
        </details>
        <details>
          <summary>{content.returns}</summary>
          <p>{content.returnsText}</p>
        </details>
        <details>
          <summary>{content.contact}</summary>
          <p>{content.contactText}</p>
        </details>
      </div>
      <div className="signature"><b>{content.brand}</b><p>{content.portfolio}</p><p>{content.note}</p></div>
    </footer>
  )
}

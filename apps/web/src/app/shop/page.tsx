'use client';

import { useEffect, useState } from 'react';
import { api, type ShopItemDto } from '@/lib/api';

export default function ShopPage() {
  const [items, setItems] = useState<ShopItemDto[]>([]);

  useEffect(() => {
    api.shopItems().then(setItems).catch(console.error);
  }, []);

  return (
    <div>
      <h1>Магазин</h1>
      <p className="muted">Скины колеса, рамки, эффекты победы</p>
      <div className="card-grid">
        {items.map((item) => (
          <div key={item.id} className="shop-item">
            <img src={item.assetUrl} alt="" width={48} height={48} />
            <div>
              <strong>{item.name}</strong>
              <p>{item.category}</p>
              <small>
                {item.priceTon && `${item.priceTon} TON`}
                {item.priceStars && ` / ${item.priceStars} Stars`}
              </small>
            </div>
          </div>
        ))}
        {!items.length && <p>Скоро — загрузите товары через админку</p>}
      </div>
    </div>
  );
}

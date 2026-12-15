import { useRef } from 'react';
import { motion } from 'motion/react';
import { useCart } from '../lib/cart.jsx';
import { useUI } from '../lib/ui.jsx';
import { flyToCart } from '../lib/motion.js';
import { formatMoney, formatNumber } from '../lib/format.js';
import { DrumstickIcon, MinusIcon, PlusIcon } from './Icons.jsx';

const toman = (n) => formatMoney(n).replace(' تومان', '');

/** Small yellow chip for a live discount. Kept as DiscountBadge for older imports. */
export function DiscountBadge({ percent, className = 'deal-chip' }) {
  return <span className={className}>{formatNumber(percent)}٪ تخفیف</span>;
}

export function Price({ product }) {
  return (
    <span className="price">
      <span className="price__now">{toman(product.final_price)}<small>تومان</small></span>
      {product.discount_active && (
        <s className="price__old"><span className="sr-only">قیمت قبلی: </span>{formatMoney(product.price)}</s>
      )}
    </span>
  );
}

/** "+" until the dish is in the cart, then a quantity stepper. The first add flies the photo to the cart. */
export function AddControl({ product, imgRef }) {
  const { items, add, setQty } = useCart();
  const line = items.find((i) => i.id === product.id);
  const addFly = () => {
    flyToCart(imgRef?.current);
    add(product);
  };
  if (!line)
    return (
      <button className="add" onClick={addFly} aria-label={`افزودن ${product.name} به سبد`}>
        <PlusIcon width={22} height={22} strokeWidth={2.4} />
      </button>
    );
  return (
    <span className="stepper" role="group" aria-label={`تعداد ${product.name}`}>
      <button onClick={addFly} aria-label="یکی بیشتر"><PlusIcon width={18} /></button>
      <span className="stepper__n" aria-live="polite">{formatNumber(line.quantity)}</span>
      <button onClick={() => setQty(product.id, line.quantity - 1)} aria-label="یکی کمتر"><MinusIcon width={18} /></button>
    </span>
  );
}

/** Dish photo, shared with the quick view through a layout id so it morphs between them. */
export function DishImage({ product, scope, imgRef, sizes }) {
  if (!product.image) return <span className="tile__ph"><DrumstickIcon width={44} height={44} /></span>;
  return (
    <motion.img
      ref={imgRef}
      layoutId={`dish-${scope}-${product.id}`}
      src={product.image}
      alt={product.name}
      loading="lazy"
      width="600"
      height="520"
      sizes={sizes}
    />
  );
}

/** The menu tile: photo (opens the quick view), name, description, price and add control. */
export default function ProductTile({ product, scope = 'grid' }) {
  const { openQuick } = useUI();
  const imgRef = useRef(null);
  return (
    <article className="tile">
      {product.discount_active && <DiscountBadge percent={product.effective_discount} />}
      <button className="tile__media" onClick={() => openQuick(product, scope)} aria-label={`جزئیات ${product.name}`}>
        <DishImage product={product} scope={scope} imgRef={imgRef} />
      </button>
      <div className="tile__body">
        <h3 className="tile__name">{product.name}</h3>
        {product.description && <p className="tile__desc">{product.description}</p>}
        <div className="tile__foot">
          <Price product={product} />
          <AddControl product={product} imgRef={imgRef} />
        </div>
      </div>
    </article>
  );
}

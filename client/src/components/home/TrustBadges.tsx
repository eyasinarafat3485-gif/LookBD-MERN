import { Award, CreditCard, Headphones, Truck } from 'lucide-react';

const BADGES = [
  {
    icon: Truck,
    title: 'Fast delivery',
    desc: 'Quick doorstep delivery across Bangladesh',
  },
  {
    icon: Award,
    title: 'Premium quality',
    desc: 'Carefully curated fashion & accessories',
  },
  {
    icon: Headphones,
    title: 'Customer Support',
    desc: 'Dedicated support at +88 01793-023820',
  },
  {
    icon: CreditCard,
    title: 'Flexible Payments',
    desc: 'COD, bKash, Nagad & SSLCommerz ready',
  },
];

export function TrustBadges() {
  return (
    <section className="max-w-[1320px] w-full mx-auto px-3 sm:px-4 py-10">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {BADGES.map((b) => {
          const Icon = b.icon;
          return (
            <div
              key={b.title}
              className="bg-surface-soft border border-slate-200 rounded-lg p-5 flex items-start gap-3.5"
            >
              <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-heading font-bold text-ink">
                  {b.title}
                </h3>
                <p className="text-xs text-ink-muted mt-0.5">{b.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

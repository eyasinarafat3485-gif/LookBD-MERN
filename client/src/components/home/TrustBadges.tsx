// import { Award, CreditCard, Headphones, Truck } from 'lucide-react';

// const BADGES = [
//   {
//     icon: Truck,
//     title: 'Fast delivery',
//     desc: 'Quick doorstep delivery across Bangladesh',
//   },
//   {
//     icon: Award,
//     title: 'Premium quality',
//     desc: 'Carefully curated fashion & accessories',
//   },
//   {
//     icon: Headphones,
//     title: 'Customer Support',
//     desc: 'Dedicated support at +88 01793-023820',
//   },
//   {
//     icon: CreditCard,
//     title: 'Flexible Payments',
//     desc: 'COD, bKash, Nagad & SSLCommerz ready',
//   },
// ];

// export function TrustBadges() {
//   return (
//     <section className="max-w-7xl mx-auto sm:px-1 py-10">
//       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
//         {BADGES.map((b) => {
//           const Icon = b.icon;

//           return (
//             <div
//               key={b.title}
//               className="group bg-surface-soft border border-slate-200 rounded-lg p-5 flex items-start gap-3.5 transition-all duration-300 ease-out hover:-translate-y-2 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10 cursor-default"
//             >
//               <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 transition-all duration-300 group-hover:bg-primary group-hover:text-white group-hover:scale-110">
//                 <Icon className="w-5 h-5 transition-transform duration-300 group-hover:rotate-6" />
//               </div>

//               <div>
//                 <h3 className="text-base font-heading font-bold text-ink transition-colors duration-300 group-hover:text-primary">
//                   {b.title}
//                 </h3>

//                 <p className="text-xs text-ink-muted mt-0.5 transition-colors duration-300 group-hover:text-ink">
//                   {b.desc}
//                 </p>
//               </div>
//             </div>
//           );
//         })}
//       </div>
//     </section>
//   );
// }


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
    <section className="max-w-7xl mx-auto px-3 sm:px-1 py-10">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {BADGES.map((b) => {
          const Icon = b.icon;

          return (
            <div
              key={b.title}
              className="group bg-white sm:bg-surface-soft border border-slate-200 rounded-[4px] sm:rounded-lg py-6 px-5 sm:p-5 flex flex-col items-center text-center sm:flex-row sm:items-start sm:text-left gap-3 sm:gap-3.5 transition-all duration-300 ease-out hover:-translate-y-2 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10 cursor-default"
            >
              {/* Mobile: কমলা বর্ডারযুক্ত বড় গোল আইকন | Desktop: আগের ডিজাইন */}
              <div className="w-12 h-12 sm:w-10 sm:h-10 rounded-full border-2 border-primary sm:border-0 bg-white sm:bg-primary/10 text-primary flex items-center justify-center shrink-0 transition-all duration-300 group-hover:border-ink sm:group-hover:border-0 group-hover:text-ink sm:group-hover:bg-primary sm:group-hover:text-white group-hover:scale-110">
                <Icon className="w-6 h-6 sm:w-5 sm:h-5 transition-transform duration-300 group-hover:rotate-6" />
              </div>

              <div>
                <h3 className="text-base font-heading font-bold uppercase sm:normal-case tracking-wide sm:tracking-normal text-ink transition-colors duration-300 group-hover:text-primary">
                  {b.title}
                </h3>

                <p className="text-xs text-ink-muted mt-1 sm:mt-0.5 transition-colors duration-300 group-hover:text-ink">
                  {b.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
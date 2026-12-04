export function AnnouncementBar() {
  return (
    <div className="bg-black text-white text-20px sm:text-[13px] py-2 px-4 text-center ">
      <span>
        New Season Sale – Up to 70% OFF 🔥
        <strong className="text-orange-500">Use Code: </strong>
        {' '}
        <strong className="font-bold tracking-wide text-orange-500">FASHION10</strong>
      </span>
    </div>
  );
}

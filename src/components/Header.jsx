function Header({ title, description, action }) {
  return (
    <header className="border-b border-[#e4e9e3] bg-[#fbfcf9] px-4 py-4 sm:px-7 lg:px-9">
      <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 sm:gap-5">
        <div className="min-w-0">
          <h1 className="truncate text-[1.35rem] font-semibold tracking-[-0.04em] text-[#21352E] sm:text-2xl">
            {title}
          </h1>
          {description && <p className="mt-1 max-w-2xl text-[13px] leading-5 text-[#6D7A72] sm:text-sm">{description}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
    </header>
  )
}

export default Header

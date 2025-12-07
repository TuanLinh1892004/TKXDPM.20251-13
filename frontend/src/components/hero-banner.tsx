export function HeroBanner() {
  return (
    <div className="bg-gradient-to-r from-primary to-accent text-primary-foreground rounded-lg overflow-hidden mb-8">
      <div className="flex items-center justify-between p-8 md:p-12">
        <div className="flex-1">
          <h2 className="text-3xl md:text-4xl font-bold mb-3">Welcome to ShopHub</h2>
          <p className="text-base md:text-lg mb-6 opacity-95">
            Discover amazing products at unbeatable prices. Shop from thousands of sellers worldwide.
          </p>
          <button className="bg-primary-foreground text-primary px-8 py-3 rounded-lg font-semibold hover:opacity-90 transition-opacity">
            Shop Now
          </button>
        </div>
        <div className="hidden md:flex items-center justify-center flex-1">
          <div className="text-6xl">🛍️</div>
        </div>
      </div>
    </div>
  )
}

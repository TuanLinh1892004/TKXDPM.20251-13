"use client"

import { Header } from "@/components/header"
import Link from "next/link"
import { Footer } from "@/components/footer"
import { notFound } from "next/navigation"
import { use, useEffect, useState } from "react"
import { getBookById, getCDById, getDVDById, getNewspaperById, getRandomProducts } from "@/api/product"
import { BookResponse, cart, CartItem, categories, Category, CDResponse, clearAccessToken, DVDResponse, getAccessToken, NewspaperResponse, ProductResponse, UserResponse } from "@/types"
import { useMounted } from "@/hooks/use-mounted"
import { Share2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { getUserByAccessToken } from "@/api/user"
import Barcode from 'react-barcode';

export default function ProductPage({ params }: { params: Promise<{ type: string, id: string }> }) {
  const resolvedParams = use(params);
  const [user, setUser] = useState<UserResponse | undefined>(undefined);
  const [cartItems, setCartItems] = useState<CartItem[]>(cart.items);
  const [book, setBook] = useState<BookResponse | undefined>(undefined);
  const [newspaper, setNewspaper] = useState<NewspaperResponse | undefined>(undefined);
  const [cd, setCD] = useState<CDResponse | undefined>(undefined);
  const [dvd, setDVD] = useState<DVDResponse | undefined>(undefined);
  const [relatedProducts, setRelatedProducts] = useState<ProductResponse[]>([]);
  const [product, setProduct] = useState<ProductResponse | undefined>(undefined);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [addToCartStatus, setAddToCartStatus] = useState<{ message?: string; type: "success" | "error" | null }>({ type: null });
  const mounted = useMounted();

  const discount = (current: number, origin: number): number => {
    return Math.round(((origin - current) / origin) * 100);
  }

  const quantityInCart = (): number => {
    if (!product) return 0;
    const item = cartItems.find(item => item._id == product._id);
    if (!item) return 0;
    return item.quantity;
  }

  const handleAddToCart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product) return;
    setAddingToCart(true);
    setAddToCartStatus({ type: null });
    await new Promise((resolve) => setTimeout(resolve, 1000));

    try {
      cart.add({
        _id: product._id,
        title: product.coreDetails.title,
        currentPrice: product.coreDetails.currentPrice,
        quantity: quantity,
        imageUrl: (product.image && product.image.url) ? product.image.url : '/placeholder.svg',
        category: product.category
      })
      setCartItems(cart.items);
      setAddToCartStatus({ message: `Added ${quantity} item(s) to cart!`, type: "success" });
    } catch (error) {
      setAddToCartStatus({ message: `${error}`, type: "error" });
    }
    setAddingToCart(false);
  }

  const handleShare = () => {
    const currentUrl = window.location.href;
    const fbShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`;
    window.open(fbShareUrl, '_blank', 'noopener,noreferrer');
  };

  useEffect(() => {
    (async () => {
      try {
        const accessToken = getAccessToken();
        if (accessToken && accessToken !== "") {
          try {
            const userResponse = await getUserByAccessToken(accessToken);
            setUser(userResponse.data);
          } catch {
            clearAccessToken();
          }
        }

        let fetchProduct;
        if (Number(resolvedParams.type) === Category.book) {
          fetchProduct = (await getBookById(resolvedParams.id)).data
          setBook(fetchProduct);
        }
        else if (Number(resolvedParams.type) === Category.newspaper) {
          fetchProduct = (await getNewspaperById(resolvedParams.id)).data
          setNewspaper(fetchProduct);
        }
        else if (Number(resolvedParams.type) === Category.cd) {
          fetchProduct = (await getCDById(resolvedParams.id)).data
          setCD(fetchProduct);
        }
        else if (Number(resolvedParams.type) === Category.dvd) {
          fetchProduct = (await getDVDById(resolvedParams.id)).data
          setDVD(fetchProduct);
        }
        else notFound()

        setProduct(fetchProduct)

        const fetchProducts = await getRandomProducts(Number(resolvedParams.type), 8);
        setRelatedProducts(fetchProducts.data.content.filter(p => p._id != fetchProduct._id));
      } catch (error) {
        notFound()
      }
    })();
  }, [resolvedParams.id, Number(resolvedParams.type)])

  if (!mounted || !product) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    mounted && product && <div className="flex flex-col min-h-screen">
      <Header
        user={user}
        onSetUser={setUser}
        cartItems={cartItems}
      />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {/* Details product */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Image Section */}
          <div className="flex flex-col gap-4">
            <div className="bg-muted rounded-lg overflow-hidden flex items-center justify-center h-96 md:h-full">
              <img src={(product.image && product.image.url) ? product.image.url : "/placeholder.svg"} alt={product.coreDetails.title} className="w-full h-full object-cover" />
            </div>
          </div>

          {/* Details Section */}
          <div className="flex flex-col gap-6">
            {/* Title */}
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-3">{product.coreDetails.title}</h1>
              <p className="text-l text-muted-foreground font-medium">Category: {categories[Number(resolvedParams.type)]}</p>
            </div>

            {/* Price */}
            <div className="bg-muted/69 p-4 rounded-lg">
              {discount(product.coreDetails.currentPrice, product.coreDetails.originalValue) > 0 &&
                <div className="flex justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl font-bold text-primary">{product.coreDetails.currentPrice.toLocaleString()} VND</span>
                    <span className="text-lg text-muted-foreground line-through">{product.coreDetails.originalValue.toLocaleString()} VND</span>
                  </div>
                  <span className="bg-destructive text-primary-foreground px-3 py-2 rounded text-sm font-bold">
                    -{discount(product.coreDetails.currentPrice, product.coreDetails.originalValue)}%
                  </span>
                </div>
              }
              {discount(product.coreDetails.currentPrice, product.coreDetails.originalValue) <= 0 &&
                <span className="text-2xl font-bold text-primary">{product.coreDetails.currentPrice.toLocaleString()} VND</span>
              }
            </div>

            {/* Description */}
            <div>
              <h3 className="text-xl font-semibold text-foreground mb-2">Description</h3>
              <p className="text-l text-muted-foreground leading-relaxed font-medium">{(product.description) ? product.description : product.coreDetails.title}</p>
            </div>

            {/* Physical Properties */}
            <div>
              <h3 className="text-xl font-semibold text-foreground mb-2">Physical Properties</h3>
              <div className="bg-muted/69 rounded-lg p-4 space-y-3">
                <div className="flex justify-between border-b border-border/50 pb-2 last:border-0 last:pb-0">
                  <span className="font-medium">Weight</span>
                  <span className="text-foreground font-bold">{product.weight.toLocaleString()} g</span>
                </div>
                {product.dimension && product.dimension.height &&
                  <div className="flex justify-between border-b border-border/50 pb-2 last:border-0 last:pb-0">
                    <span className="font-medium">Height</span>
                    <span className="text-foreground font-bold">{product.dimension.height.toLocaleString()} mm</span>
                  </div>
                }
                {product.dimension && product.dimension.width &&
                  <div className="flex justify-between border-b border-border/50 pb-2 last:border-0 last:pb-0">
                    <span className="font-medium">Width</span>
                    <span className="text-foreground font-bold">{product.dimension.width.toLocaleString()} mm</span>
                  </div>
                }
                {product.dimension && product.dimension.length &&
                  <div className="flex justify-between border-b border-border/50 pb-2 last:border-0 last:pb-0">
                    <span className="font-medium">Length</span>
                    <span className="text-foreground font-bold">{product.dimension.length.toLocaleString()} mm</span>
                  </div>
                }
              </div>
            </div>

            {/* Status */}
            <div>
              <h3 className="text-xl font-semibold text-foreground mb-2">Status</h3>
              <p className={`font-medium ${product.status === "available" ? "text-green-500" : "text-red-500"}`}>
                {product.status === "available" ? "Available" : "Deactivated"}
              </p>
            </div>

            {/* Barcode */}
            {product.coreDetails && product.coreDetails.barcode &&
              <div>
                <h3 className="text-xl font-semibold text-foreground mb-2">Barcode</h3>
                <div className="bg-white inline-block overflow-hidden">
                  <Barcode
                    value={product.coreDetails.barcode}
                    width={1.8}
                    height={40}
                    fontSize={14}
                    margin={0}
                    background="transparent"
                  />
                </div>
              </div>
            }

            {/* Product Owner */}
            <div>
              <h3 className="text-xl font-semibold text-foreground mb-2">Product Owner</h3>
              <p className="text-l text-muted-foreground leading-relaxed font-medium">{product.owner}</p>
            </div>

            {/* Quantity Selector */}
            <div>
              <h3 className="text-xl font-semibold text-foreground mb-3">Quantity</h3>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  disabled={product.status != "available"}
                >
                  -
                </Button>
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, Number.parseInt(e.target.value) || 1))}
                  className="w-16 px-3 py-2 border border-border rounded text-center"
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setQuantity(quantity + 1)}
                  disabled={product.status != "available" || quantity + quantityInCart() >= product.quantity}
                >
                  +
                </Button>
                <span className="text-sm text-muted-foreground ml-4">{(quantity + quantityInCart() <= product.quantity) ? "In Stock" : "Out of Stock"}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div>
              <p className={`h-2 text-sm font-medium animate-in fade-in duration-300 ${addToCartStatus.type === "success" ? "text-green-600" : "text-red-600"}`}>
                {addToCartStatus.type ? addToCartStatus.message : ""}
              </p>
              <div className="flex gap-3 pt-4">
                <Button
                  size="lg"
                  className="flex-1 bg-primary hover:bg-primary/69 text-primary-foreground"
                  onClick={handleAddToCart}
                  disabled={addingToCart || product.status != "available" || quantity + quantityInCart() > product.quantity}
                >
                  {addingToCart ? "Adding..." : "Add to Cart"}
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={handleShare}
                >
                  <Share2 size={20} />
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Book */}
        {Number(resolvedParams.type) === Category.book && book && (
          <div className="mt-4 p-4 bg-muted/30 rounded-lg border border-border/50 text-left">
            <h1 className="text-2xl font-bold mb-3 pb-2">Book Information</h1>
            <div className="space-y-2">
              <div className="flex justify-between text-l border-b border-border last:border-0 py-3">
                <span className="text-muted-foreground">Authors:</span>
                <span className="font-medium text-right">{book.authors.join(", ")}</span>
              </div>
              <div className="flex justify-between text-l border-b border-border last:border-0 py-3">
                <span className="text-muted-foreground">Cover:</span>
                <span className="font-medium capitalize">{book.coverType}</span>
              </div>
              <div className="flex justify-between text-l border-b border-border last:border-0 py-3">
                <span className="text-muted-foreground">Publisher:</span>
                <span className="font-medium">{book.publisher}</span>
              </div>
              <div className="flex justify-between text-l border-b border-border last:border-0 py-3">
                <span className="text-muted-foreground">Published:</span>
                <span className="font-medium">{new Date(book.publicationDate).toLocaleDateString('vi-VN')}</span>
              </div>
              {book.additional && book.additional.numberOfPages &&
                <div className="flex justify-between text-l border-b border-border last:border-0 py-3">
                  <span className="text-muted-foreground">Number of Pages:</span>
                  <span className="font-medium">{book.additional.numberOfPages}</span>
                </div>
              }
              {book.additional && book.additional.language &&
                <div className="flex justify-between text-l border-b border-border last:border-0 py-3">
                  <span className="text-muted-foreground">Language:</span>
                  <span className="font-medium">{book.additional.language}</span>
                </div>
              }
              {book.additional && book.additional.genre &&
                <div className="flex justify-between text-l border-b border-border last:border-0 py-3">
                  <span className="text-muted-foreground">Genre:</span>
                  <span className="font-medium">{book.additional.genre}</span>
                </div>
              }
            </div>
          </div>
        )}

        {/* Newspaper */}
        {Number(resolvedParams.type) === Category.newspaper && newspaper && (
          <div className="mt-4 p-4 bg-muted/30 rounded-lg border border-border/50 text-left">
            <h1 className="text-2xl font-bold mb-3 pb-2">Newspaper Information</h1>
            <div className="space-y-2">
              <div className="flex justify-between text-l border-b border-border last:border-0 py-3">
                <span className="text-muted-foreground">Editor-in-Chief:</span>
                <span className="font-medium">{newspaper.editorInChief}</span>
              </div>
              <div className="flex justify-between text-l border-b border-border last:border-0 py-3">
                <span className="text-muted-foreground">Publisher:</span>
                <span className="font-medium">{newspaper.publisher}</span>
              </div>
              <div className="flex justify-between text-l border-b border-border last:border-0 py-3">
                <span className="text-muted-foreground">Published Date:</span>
                <span className="font-medium">{new Date(newspaper.publicationDate).toLocaleDateString('vi-VN')}</span>
              </div>
              {newspaper.additional && newspaper.additional.issueNumber && (
                <div className="flex justify-between text-l border-b border-border last:border-0 py-3">
                  <span className="text-muted-foreground">Issue Number:</span>
                  <span className="font-medium">{newspaper.additional.issueNumber}</span>
                </div>
              )}
              {newspaper.additional && newspaper.additional.publicationFrequency && (
                <div className="flex justify-between text-l border-b border-border last:border-0 py-3">
                  <span className="text-muted-foreground">Frequency:</span>
                  <span className="font-medium">{newspaper.additional.publicationFrequency}</span>
                </div>
              )}
              {newspaper.additional && newspaper.additional.issn && (
                <div className="flex justify-between text-l border-b border-border last:border-0 py-3">
                  <span className="text-muted-foreground">ISSN:</span>
                  <span className="font-medium">{newspaper.additional.issn}</span>
                </div>
              )}
              {newspaper.additional && newspaper.additional.language && (
                <div className="flex justify-between text-l border-b border-border last:border-0 py-3">
                  <span className="text-muted-foreground">Language:</span>
                  <span className="font-medium">{newspaper.additional.language}</span>
                </div>
              )}
              {newspaper.additional && newspaper.additional.sections && (
                <div className="flex justify-between text-l border-b border-border last:border-0 py-3">
                  <span className="text-muted-foreground">Sections:</span>
                  <span className="font-medium font-mono">{newspaper.additional.sections}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* CD */}
        {Number(resolvedParams.type) === Category.cd && cd && (
          <div className="mt-4 p-4 bg-muted/30 rounded-lg border border-border/50 text-left">
            <h1 className="text-2xl font-bold mb-3 pb-2">CD Information</h1>
            <div className="space-y-2">
              <div className="flex justify-between text-l border-b border-border last:border-0 py-3">
                <span className="text-muted-foreground">Artists:</span>
                <span className="font-medium text-right">{cd.artists.join(", ")}</span>
              </div>
              <div className="flex justify-between text-l border-b border-border last:border-0 py-3">
                <span className="text-muted-foreground">Genre:</span>
                <span className="font-medium">{cd.genre}</span>
              </div>
              <div className="flex justify-between text-l border-b border-border last:border-0 py-3">
                <span className="text-muted-foreground">Record Labels:</span>
                <span className="font-medium text-right">{cd.recordLabels.join(", ")}</span>
              </div>
              <div className="flex flex-col gap-2 pt-2 border-b border-border last:border-0 py-3">
                <span className="text-muted-foreground text-l">Tracks List:</span>
                <div className="bg-background/50 rounded-md border border-border/40 overflow-hidden">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50 text-muted-foreground uppercase text-[10px] font-bold">
                      <tr>
                        <th className="px-4 py-2 text-left w-12">#</th>
                        <th className="px-2 py-2 text-left">Title</th>
                        <th className="px-4 py-2 text-right">Length</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/30">
                      {cd.tracksList.map((track, index) => (
                        <tr key={index} className="hover:bg-muted/20 transition-colors">
                          <td className="px-4 py-2 text-muted-foreground">{index + 1}</td>
                          <td className="px-2 py-2 font-medium">{track.title}</td>
                          <td className="px-4 py-2 text-right text-muted-foreground">
                            {Math.floor(track.length / 60)}:{String(track.length % 60).padStart(2, '0')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
              {cd.additional && cd.additional.releaseDate && (
                <div className="flex justify-between text-l border-b border-border last:border-0 py-3">
                  <span className="text-muted-foreground">Release Date:</span>
                  <span className="font-medium">{new Date(cd.additional.releaseDate).toLocaleDateString('vi-VN')}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* DVD */}
        {Number(resolvedParams.type) === Category.dvd && dvd && (
          <div className="mt-4 p-4 bg-muted/30 rounded-lg border border-border/50 text-left">
            <h1 className="text-2xl font-bold mb-3 pb-2">DVD Information</h1>
            <div className="space-y-2">
              <div className="flex justify-between text-l border-b border-border last:border-0 py-3">
                <span className="text-muted-foreground">Director:</span>
                <span className="font-medium">{dvd.director}</span>
              </div>
              <div className="flex justify-between text-l border-b border-border last:border-0 py-3">
                <span className="text-muted-foreground">Disc Type:</span>
                <span className="font-medium uppercase">{dvd.discType}</span>
              </div>
              <div className="flex justify-between text-l border-b border-border last:border-0 py-3">
                <span className="text-muted-foreground">Runtime:</span>
                <span className="font-medium">{dvd.runtime} minutes</span>
              </div>
              <div className="flex justify-between text-l border-b border-border last:border-0 py-3">
                <span className="text-muted-foreground">Studio:</span>
                <span className="font-medium">{dvd.studio}</span>
              </div>
              <div className="flex justify-between text-l border-b border-border last:border-0 py-3">
                <span className="text-muted-foreground">Language:</span>
                <span className="font-medium">{dvd.language}</span>
              </div>
              <div className="flex justify-between text-l border-b border-border last:border-0 py-3">
                <span className="text-muted-foreground">Subtitles:</span>
                <span className="font-medium text-right">{dvd.subtitles.join(", ")}</span>
              </div>
              {dvd.additional && dvd.additional.releaseDate && (
                <div className="flex justify-between text-l border-b border-border last:border-0 py-3">
                  <span className="text-muted-foreground">Release Date:</span>
                  <span className="font-medium">{new Date(dvd.additional.releaseDate).toLocaleDateString('vi-VN')}</span>
                </div>
              )}
              {dvd.additional && dvd.additional.genre && (
                <div className="flex justify-between text-l border-b border-border last:border-0 py-3">
                  <span className="text-muted-foreground">Genre:</span>
                  <span className="font-medium">{dvd.additional.genre}</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Related Products Section */}
        <div className="mt-16 pt-8 border-t border-border">
          <h2 className="text-2xl font-bold text-foreground mb-6">Related Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.map((relatedProduct) => (
              <Link
                key={relatedProduct._id}
                className="group bg-card rounded-xl border border-border overflow-hidden hover:shadow-md transition-shadow"
                href={`/product/${relatedProduct.category}/${relatedProduct._id}`}
              >
                <div className="relative aspect-3/2 w-full bg-muted overflow-hidden">
                  <img
                    src={(relatedProduct.image && relatedProduct.image.url) ? relatedProduct.image.url : "/placeholder.svg"}
                    alt={relatedProduct.coreDetails.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {discount(relatedProduct.coreDetails.currentPrice, relatedProduct.coreDetails.originalValue) > 0 && (
                    <div className="absolute top-2 right-2 bg-destructive text-primary-foreground px-2 py-1 rounded text-xs font-bold">
                      -{discount(relatedProduct.coreDetails.currentPrice, relatedProduct.coreDetails.originalValue)}%
                    </div>
                  )}
                </div>

                <div className="p-4 flex flex-col grow">
                  <p className="text-sm font-semibold text-foreground line-clamp-2 h-10">
                    {relatedProduct.coreDetails.title}
                  </p>
                  <div className="flex flex-col">
                    <span className="text-primary font-bold">
                      {relatedProduct.coreDetails.currentPrice.toLocaleString()} VND
                    </span>
                    {relatedProduct.coreDetails.originalValue > relatedProduct.coreDetails.currentPrice && (
                      <span className="text-xs text-muted-foreground line-through">
                        {relatedProduct.coreDetails.originalValue.toLocaleString()} VND
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}

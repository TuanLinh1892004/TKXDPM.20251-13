"use client"

import type React from "react"

import { Header } from "@/components/header"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { useEffect, useRef, useState } from "react"
import { useRouter } from "next/navigation"
import { PackagePlus, ChevronDown, FileImage, X, ArrowLeft } from "lucide-react"
import AccountSidebar from "@/components/account-sidebar"
import { clearAccessToken, getAccessToken, UserResponse, role, CartItem, cart, categories, Category, CDTrack, ProductRequest, ProductStatus, Cover, BookRequest, BookResponse, NewspaperResponse, CDResponse, DVDResponse, ProductResponse, ManagerResponse, NewspaperRequest, CDRequest, DVDRequest } from "@/types"
import { getUserByAccessToken, updateUser, changePassword } from "@/api/user"
import { changeImage, createBook, createCD, createDVD, createNewspaper, deleteProducts, getBookById, getCDById, getDVDById, getManagerByEmail, getNewspaperById, getProductsByOwner, updateBook, updateCD, updateDVD, updateNewspaper } from "@/api/product"
import { Pagination } from "@/components/pagnition"

export default function ManageProductsPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>(cart.items);
  const [user, setUser] = useState<UserResponse | undefined>(undefined);
  const [productPage, setProductPage] = useState(0);
  const [productPageToView, setProductPageToView] = useState(0);
  const [productLimit, setProductLimit] = useState(5);
  const [products, setProducts] = useState<ProductResponse[]>([]);
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
  const [historyPage, setHistoryPage] = useState(0);
  const [historyLimit, setHistoryLimit] = useState(5);
  const [manager, setManager] = useState<ManagerResponse | undefined>(undefined);
  const [state, setState] = useState<'view' | 'update' | 'create'>('view');
  const [deleting, setDeleting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const emptyProduct = {
    _id: "",
    title: "",
    imageUrl: "",
    image: null,
    description: "",
    quantity: 0,
    price: 0,
    status: "available",
    weight: 0, height: 0, width: 0, length: 0,
    barcode: "",
    category: -1,
    authors: "",
    publisher: "",
    publicationDate: new Date(),
    coverType: "paperback",
    numberOfPages: 0,
    language: "",
    genre: "",
    editorInChief: "",
    issueNumber: "",
    publicationFrequency: "",
    issn: "",
    sections: "",
    artists: "",
    recordLabels: "",
    releaseDate: new Date(),
    discType: "bluray",
    director: "",
    runtime: 0,
    studio: "",
    subtitles: "",
    tracksList: [],
  }
  const [editProduct, setEditProduct] = useState<{
    _id: string,
    title: string,
    imageUrl: string,
    image: File | null,
    description: string,
    quantity: number,
    price: number,
    status: string,
    weight: number, height: number, width: number, length: number,
    barcode: string,
    category: number,
    authors: string,
    publisher: string,
    publicationDate: Date,
    coverType: string,
    numberOfPages: number,
    language: string,
    genre: string,
    editorInChief: string,
    issueNumber: string,
    publicationFrequency: string,
    issn: string,
    sections: string,
    artists: string,
    recordLabels: string,
    releaseDate: Date,
    discType: string,
    director: string,
    runtime: number,
    studio: string,
    subtitles: string,
    tracksList: CDTrack[]
  }>(emptyProduct);
  const [editingProduct, setEditingProduct] = useState(false);
  const [editProductStatus, setEditProductStatus] = useState<{ message?: string, type: null | "success" | "error" }>({ type: null });
  const router = useRouter();

  const validateBarcode = (barcode: string): boolean => (barcode.length > 0 && /^[\x00-\x7F]+$/.test(barcode));

  const formatDateForInput = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  const stringToArray = (input: string): string[] => {
    if (!input) return [];
    return input.split(',').map(item => item.trim()).filter(item => item !== "");
  };

  const fetch = async () => {
    if (!user) return;
    try {
      const fetchProducts = await getProductsByOwner(user.email, productPage * productLimit, productLimit);
      setProducts(fetchProducts.data.content);
    } catch (error) {
      setProducts([])
    }
    setProductPageToView(productPage)

    try {
      const fetchManager = await getManagerByEmail(user.email);
      setManager(fetchManager.data);
    } catch (error) {
      setManager(undefined)
    }
  }

  const handleClickProduct = async (e: React.FormEvent, _id: string, category: number) => {
    e.preventDefault();
    let fetchProduct: any;
    if (category == Category.book) fetchProduct = await getBookById(_id);
    else if (category == Category.newspaper) fetchProduct = await getNewspaperById(_id);
    else if (category == Category.cd) fetchProduct = await getCDById(_id);
    else if (category == Category.dvd) fetchProduct = await getDVDById(_id);
    else return;
    const productToEdit = emptyProduct;

    productToEdit._id = fetchProduct.data._id;
    productToEdit.category = fetchProduct.data.category;
    productToEdit.description = fetchProduct.data.description ? fetchProduct.data.description : "";
    productToEdit.quantity = fetchProduct.data.quantity;
    productToEdit.title = fetchProduct.data.coreDetails.title;
    productToEdit.imageUrl = fetchProduct.data.image ? fetchProduct.data.image.url : "";
    productToEdit.price = fetchProduct.data.coreDetails.currentPrice;
    productToEdit.status = fetchProduct.data.status;
    productToEdit.weight = fetchProduct.data.weight;
    productToEdit.height = (fetchProduct.data.dimension && fetchProduct.data.dimension.height) ? fetchProduct.data.dimension.height : 0;
    productToEdit.width = (fetchProduct.data.dimension && fetchProduct.data.dimension.width) ? fetchProduct.data.dimension.width : 0;
    productToEdit.length = (fetchProduct.data.dimension && fetchProduct.data.dimension.length) ? fetchProduct.data.dimension.length : 0;
    productToEdit.barcode = fetchProduct.data.coreDetails.barcode ? fetchProduct.data.coreDetails.barcode : "";
    if (category == Category.book) {
      productToEdit.authors = fetchProduct.data.authors.join(", ");
      productToEdit.publisher = fetchProduct.data.publisher;
      productToEdit.publicationDate = new Date(fetchProduct.data.publicationDate);
      productToEdit.coverType = fetchProduct.data.coverType
      productToEdit.numberOfPages = (fetchProduct.data.additional && fetchProduct.data.additional.numberOfPages) ? fetchProduct.data.additional.numberOfPages : 0;
      productToEdit.language = (fetchProduct.data.additional && fetchProduct.data.additional.language) ? fetchProduct.data.additional.language : "";
      productToEdit.genre = (fetchProduct.data.additional && fetchProduct.data.additional.genre) ? fetchProduct.data.additional.genre : "";
    }
    else if (category == Category.newspaper) {
      productToEdit.editorInChief = fetchProduct.data.editorInChief;
      productToEdit.publisher = fetchProduct.data.publisher;
      productToEdit.publicationDate = new Date(fetchProduct.data.publicationDate);
      productToEdit.issueNumber = (fetchProduct.data.additional && fetchProduct.data.additional.issueNumber) ? fetchProduct.data.additional.issueNumber : "";
      productToEdit.publicationFrequency = (fetchProduct.data.additional && fetchProduct.data.additional.publicationFrequency) ? fetchProduct.data.additional.publicationFrequency : "";
      productToEdit.issn = (fetchProduct.data.additional && fetchProduct.data.additional.issn) ? fetchProduct.data.additional.issn : "";
      productToEdit.language = (fetchProduct.data.additional && fetchProduct.data.additional.language) ? fetchProduct.data.additional.language : "";
      productToEdit.sections = (fetchProduct.data.additional && fetchProduct.data.additional.sections) ? fetchProduct.data.additional.sections : "";
    }
    else if (category == Category.cd) {
      productToEdit.artists = fetchProduct.data.artists.join(", ");
      productToEdit.recordLabels = fetchProduct.data.recordLabels.join(", ");
      productToEdit.tracksList = fetchProduct.data.tracksList;
      productToEdit.genre = fetchProduct.data.genre;
      productToEdit.releaseDate = (fetchProduct.data.additional && fetchProduct.data.additional.releaseDate) ? (new Date(fetchProduct.data.additional.releaseDate)) : (new Date());
    }
    else if (category == Category.dvd) {
      productToEdit.discType = fetchProduct.data.discType;
      productToEdit.director = fetchProduct.data.director;
      productToEdit.runtime = fetchProduct.data.runtime;
      productToEdit.studio = fetchProduct.data.studio;
      productToEdit.language = fetchProduct.data.language;
      productToEdit.subtitles = fetchProduct.data.subtitles.join(", ");
      productToEdit.releaseDate = (fetchProduct.data.additional && fetchProduct.data.additional.releaseDate) ? (new Date(fetchProduct.data.additional.releaseDate)) : (new Date());
      productToEdit.genre = (fetchProduct.data.additional && fetchProduct.data.additional.genre) ? fetchProduct.data.additional.genre : "";
    }

    setEditingProduct(false);
    setEditProductStatus({ type: null });
    setEditProduct(productToEdit);
    setState("update");
  }

  const handleDeleteProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setDeleting(true);
    try {
      await deleteProducts({ ids: selectedProducts }, getAccessToken()!);
      await fetch();
      setSelectedProducts([]);
      alert("Products delete successfully");
    }
    catch (error) {
      alert(error);
    }
    setDeleting(false);
  }

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setEditProductStatus({ type: null });
    if (editProduct.title.trim() == "") {
      setEditProductStatus({ type: "error", message: "Title missing" });
      return;
    }
    if (editProduct.price <= 0) {
      setEditProductStatus({ type: "error", message: "Price missing" });
      return;
    }
    if (editProduct.weight <= 0) {
      setEditProductStatus({ type: "error", message: "Weight missing" });
      return;
    }
    if (editProduct.quantity < 0) {
      setEditProductStatus({ type: "error", message: "Weight missing" });
      return;
    }
    if (editProduct.category < 0) {
      setEditProductStatus({ type: "error", message: "Category missing" });
      return;
    }

    const productToSave: ProductRequest = {
      description: (editProduct.description.trim() == "") ? undefined : editProduct.description.trim(),
      dimension: {
        height: (editProduct.height <= 0) ? undefined : editProduct.height,
        width: (editProduct.width <= 0) ? undefined : editProduct.width,
        length: (editProduct.length <= 0) ? undefined : editProduct.length,
      },
      weight: editProduct.weight,
      coreDetails: {
        barcode: (validateBarcode(editProduct.barcode.trim())) ? editProduct.barcode.trim() : undefined,
        title: editProduct.title.trim(),
        originalValue: editProduct.price,
        currentPrice: editProduct.price,
      },
      status: editProduct.status as any,
      quantity: editProduct.quantity,
    }

    try {
      if (editProduct.category == Category.book) {
        if (stringToArray(editProduct.authors).length < 1) {
          setEditProductStatus({ type: "error", message: "Authors missing" });
          return;
        }
        if (editProduct.coverType.trim() == "") {
          setEditProductStatus({ type: "error", message: "Cover Type missing" });
          return;
        }
        if (editProduct.publisher.trim() == "") {
          setEditProductStatus({ type: "error", message: "Publisher missing" });
          return;
        }

        setEditingProduct(true);
        const bookToSave: BookRequest = {
          ...productToSave,
          authors: stringToArray(editProduct.authors),
          coverType: editProduct.coverType as any,
          publisher: editProduct.publisher.trim(),
          publicationDate: editProduct.publicationDate,
          additional: {
            numberOfPages: (editProduct.numberOfPages <= 0) ? undefined : editProduct.numberOfPages,
            language: (editProduct.language.trim() == "") ? undefined : editProduct.language.trim(),
            genre: (editProduct.genre.trim() == "") ? undefined : editProduct.genre.trim(),
          }
        }

        let fetchProduct;
        if (state == "create") fetchProduct = await createBook(bookToSave, getAccessToken()!);
        if (state == "update") fetchProduct = await updateBook(editProduct._id, bookToSave, getAccessToken()!);
        if (editProduct.image) await changeImage(fetchProduct!.data._id, editProduct.image, getAccessToken()!);
      }
      if (editProduct.category == Category.newspaper) {
        if (editProduct.editorInChief.trim() == "") {
          setEditProductStatus({ type: "error", message: "Editor-in-Chief missing" });
          return;
        }
        if (editProduct.publisher.trim() == "") {
          setEditProductStatus({ type: "error", message: "Publisher missing" });
          return;
        }

        setEditingProduct(true);
        const newspaperToSave: NewspaperRequest = {
          ...productToSave,
          editorInChief: editProduct.editorInChief.trim(),
          publisher: editProduct.publisher.trim(),
          publicationDate: editProduct.publicationDate,
          additional: {
            issueNumber: (editProduct.issueNumber.trim() == "") ? undefined : editProduct.issueNumber.trim(),
            publicationFrequency: (editProduct.publicationFrequency.trim() == "") ? undefined : editProduct.publicationFrequency.trim(),
            issn: (editProduct.issn.trim() == "") ? undefined : editProduct.issn.trim(),
            language: (editProduct.language.trim() == "") ? undefined : editProduct.language.trim(),
            sections: (editProduct.sections.trim() == "") ? undefined : editProduct.sections.trim(),
          }
        }

        let fetchProduct;
        if (state == "create") fetchProduct = await createNewspaper(newspaperToSave, getAccessToken()!);
        if (state == "update") fetchProduct = await updateNewspaper(editProduct._id, newspaperToSave, getAccessToken()!);
        if (editProduct.image) await changeImage(fetchProduct!.data._id, editProduct.image, getAccessToken()!);
      }
      if (editProduct.category == Category.cd) {
        if (stringToArray(editProduct.artists).length < 1) {
          setEditProductStatus({ type: "error", message: "Artists missing" });
          return;
        }
        if (stringToArray(editProduct.recordLabels).length < 1) {
          setEditProductStatus({ type: "error", message: "Record labels missing" });
          return;
        }
        if (editProduct.tracksList.length < 1) {
          setEditProductStatus({ type: "error", message: "Tracks list empty" });
          return;
        }
        for (let i = 0; i < editProduct.tracksList.length; i++) {
          if (editProduct.tracksList[i].title == "" || editProduct.tracksList[i].length <= 0) {
            setEditProductStatus({ type: "error", message: `Track ${i + 1} missing` });
            return;
          }
        }
        if (editProduct.genre.trim() == "") {
          setEditProductStatus({ type: "error", message: "Genre missing" });
          return;
        }

        setEditingProduct(true);
        const cdToSave: CDRequest = {
          ...productToSave,
          artists: stringToArray(editProduct.artists),
          recordLabels: stringToArray(editProduct.recordLabels),
          tracksList: editProduct.tracksList,
          genre: editProduct.genre.trim(),
          additional: {
            releaseDate: editProduct.releaseDate
          }
        }

        let fetchProduct;
        if (state == "create") fetchProduct = await createCD(cdToSave, getAccessToken()!);
        if (state == "update") fetchProduct = await updateCD(editProduct._id, cdToSave, getAccessToken()!);
        if (editProduct.image) await changeImage(fetchProduct!.data._id, editProduct.image, getAccessToken()!);
      }
      if (editProduct.category == Category.dvd) {
        if (editProduct.director.trim() == "") {
          setEditProductStatus({ type: "error", message: "Director missing" });
          return;
        }
        if (editProduct.runtime <= 0) {
          setEditProductStatus({ type: "error", message: "Runtime missing" });
          return;
        }
        if (editProduct.studio.trim() == "") {
          setEditProductStatus({ type: "error", message: "Studio missing" });
          return;
        }
        if (editProduct.language.trim() == "") {
          setEditProductStatus({ type: "error", message: "Language missing" });
          return;
        }
        if (stringToArray(editProduct.subtitles).length < 1) {
          setEditProductStatus({ type: "error", message: "Subtitles missing" });
          return;
        }

        setEditingProduct(true);
        const dvdToSave: DVDRequest = {
          ...productToSave,
          discType: editProduct.discType as any,
          director: editProduct.director.trim(),
          runtime: editProduct.runtime,
          studio: editProduct.studio.trim(),
          language: editProduct.language.trim(),
          subtitles: stringToArray(editProduct.subtitles),
          additional: {
            releaseDate: editProduct.releaseDate,
            genre: (editProduct.genre.trim() == "") ? undefined : editProduct.genre.trim(),
          }
        }

        let fetchProduct;
        if (state == "create") fetchProduct = await createDVD(dvdToSave, getAccessToken()!);
        if (state == "update") fetchProduct = await updateDVD(editProduct._id, dvdToSave, getAccessToken()!);
        if (editProduct.image) await changeImage(fetchProduct!.data._id, editProduct.image, getAccessToken()!);
      }
      await fetch();
      setEditProductStatus({ type: "success", message: `${state} product successfully` })
    } catch (error) {
      setEditProductStatus({ type: "error", message: `${error}` })
    }

    setEditingProduct(false);
  }

  useEffect(() => {
    const accessToken = getAccessToken();
    if (!accessToken || accessToken === "") router.push("/login");
    (async () => {
      try {
        if (!user) {
          const userResponse = await getUserByAccessToken(accessToken!);
          setUser(userResponse.data);
        }
      } catch {
        clearAccessToken();
        router.push("/login");
      }

      if (user) await fetch();
    })()
  }, [productPage, productLimit, user])

  if (user && (!role.productManager(user.roleBitmask) || (!role.administrator(user.roleBitmask) && user.blocked))) {
    return <div className="min-h-screen flex items-center justify-center">You don't have permission to view this page</div>;
  }

  return (
    user && <div className="flex flex-col min-h-screen">
      <Header
        user={user}
        onSetUser={setUser}
        cartItems={cartItems}
        navigateToLogin={true}
      />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold text-foreground mb-8">Manager Products</h1>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Navigation */}
          <AccountSidebar
            user={user}
            onSetUser={setUser}
          />

          {/* View products */}
          {state == "view" &&
            <div className="lg:col-span-3 space-y-8">
              <div className="w-full">
                {/* Products */}
                <div className="bg-card rounded-lg p-8 border border-border">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">Products List</h2>
                    <button
                      type="button"
                      onClick={() => { setEditingProduct(false); setEditProductStatus({ type: null }); setEditProduct(emptyProduct); setState("create") }}
                      className="text-sm font-medium text-primary hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      + Add Product
                    </button>
                  </div>
                  {products.map((p) => (
                    <div key={p._id} className="bg-card rounded-lg border border-border overflow-hidden mt-2">
                      <div className="p-4 w-full hover:bg-muted/50 transition-colors justify-between items-center flex">
                        <div className="w-full flex items-center gap-6">
                          <input
                            type="checkbox"
                            checked={selectedProducts.includes(p._id)}
                            onChange={() => {
                              if (!selectedProducts.includes(p._id)) setSelectedProducts([...selectedProducts, p._id]);
                              else setSelectedProducts(selectedProducts.filter((o) => (o != p._id)));
                            }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-5 h-5 accent-primary"
                          />
                          <div className="w-20 h-20 bg-muted rounded-lg overflow-hidden shrink-0">
                            <img src={(p.image && p.image.url) ? p.image.url : "placeholder.svg"} className="w-full h-full object-cover" />
                          </div>
                          <div className="flex flex-col gap-2">
                            <span className="text-sm font-medium text-foreground flex">{categories[p.category]}: <span className="ml-2">{p.coreDetails.title}</span></span>
                            <span className="text-sm font-medium text-foreground flex">Quantity: <span className="ml-2">{p.quantity}</span></span>
                            <span className="text-sm font-medium text-foreground flex">Status: <span className={`ml-2 ${p.status == "available" ? "text-green-600" : "text-red-600"}`}>{p.status}</span></span>
                          </div>
                        </div>
                        <Button
                          onClick={(e) => handleClickProduct(e, p._id, p.category)}
                          className="h-10 text-primary border-primary hover:bg-primary/5"
                          variant={"outline"}
                        >
                          Details
                        </Button>
                      </div>
                    </div>
                  ))}
                  {selectedProducts.length > 0 &&
                    <div className="flex justify-between items-center">
                      <Button
                        className="mt-6"
                        disabled={deleting}
                        onClick={handleDeleteProduct}
                      >
                        {deleting ? "Deleting..." : "Delete"}
                      </Button>
                      <button
                        type="button"
                        onClick={() => { setSelectedProducts([]) }}
                        className="text-sm font-medium text-primary hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        Clear <span>{selectedProducts.length} products</span>
                      </button>
                    </div>
                  }

                  <Pagination
                    page={productPage}
                    onPageChange={setProductPage}
                    pageToView={productPageToView}
                    lastPage={products.length < productLimit}
                  />
                </div>
              </div>
              <div className="space-y-8">
                <div className="bg-card rounded-lg p-8 border border-border">
                  <h2 className="text-xl font-bold text-foreground mb-6 flex items-center">History</h2>
                  <span className="text-sm font-medium">Products deleted <span>{manager ? `in ${(new Date(manager.date)).toLocaleDateString("vi-VN")}` : ""}: <span className="text-red-400 font-semibold">{manager ? manager.deleted : 0}</span></span></span>
                  {manager && [...manager.history].reverse().slice(historyPage * historyLimit, (historyPage + 1) * historyLimit).map((p, key) => (
                    <div key={key} className="bg-card rounded-lg border border-border overflow-hidden mt-2">
                      <div className="p-4 w-full hover:bg-muted/50 transition-colors justify-between items-center flex">
                        <div className="flex flex-col gap-2">
                          <span className="text-sm font-medium text-foreground flex">Action: <span className={`ml-2 ${p.action == "addition" ? "text-green-600" : (p.action == "editing" ? "text-blue-600" : "text-red-600")}`}>{p.action}</span></span>
                          <span className="text-sm font-medium text-foreground flex">Time: {(new Date(p.date)).toLocaleDateString("vi-VN")}</span>
                          <span className="text-sm font-medium text-foreground flex">Products affected: {p.productIds.length}</span>
                          <span className="text-sm font-medium text-foreground flex" title={p.description}>
                            Description:
                            <span className="ml-2 font-normal">
                              {p.description ? (p.description.length > 90 ? p.description.substring(0, 90) + "..." : p.description) : "No description"}
                            </span>
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                  <Pagination
                    page={historyPage}
                    onPageChange={setHistoryPage}
                    pageToView={historyPage}
                    lastPage={manager ? (historyPage + 1) * historyLimit >= manager.history.length : true}
                  />
                </div>
              </div>
            </div>
          }

          {/* Create or Update Content */}
          {(state == "update" || state == "create") &&
            <div className="lg:col-span-3 space-y-8">
              {/* Edit Product */}
              <div className="bg-card rounded-lg p-8 border border-border">
                <div className="flex justify-between items-center">
                  <Button
                    className="mb-6"
                    onClick={() => setState("view")}
                  >
                    <ArrowLeft size={20} />
                  </Button>
                  {state == "update" &&
                    <Button
                      onClick={() => router.push(`/product/${editProduct.category}/${editProduct._id}`)}
                      className="text-primary border-primary hover:bg-primary/5"
                      variant={"outline"}
                    >
                      Go to Overview
                    </Button>
                  }

                </div>

                <h2 className="text-xl font-bold text-foreground mb-6 flex items-center gap-2">
                  <PackagePlus size={20} /> {(state == "create") ? "Create New Product" : "Update Product"}
                </h2>
                <div className="flex flex-col gap-6">
                  {/* Image and Title and Owner */}
                  <div className="flex items-center justify-between">
                    {/* Image */}
                    {editProduct.imageUrl != "" &&
                      <div className="w-32 h-24 bg-muted rounded-lg overflow-hidden shrink-0">
                        <img src={editProduct.imageUrl} alt={editProduct.imageUrl} className="w-full h-full object-cover" />
                      </div>
                    }
                    {/* Title */}
                    <div className={`flex flex-col ${editProduct.imageUrl == "" ? "w-1/3" : "w-2/9"}`}>
                      <span className="font-semibold text-foreground mb-1 flex-row">Title <span className="text-red-600">*</span></span>
                      <input
                        type="text"
                        value={editProduct.title}
                        placeholder="My super sweet cutie book"
                        onChange={(e) => setEditProduct({ ...editProduct, title: e.target.value })}
                        disabled={state == "update"}
                        className="w-full px-4 h-10 border border-border rounded-lg disabled:bg-muted/50 disabled:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                      />
                    </div>
                    {/* Owner */}
                    <div className={`flex flex-col ${editProduct.imageUrl == "" ? "w-1/3" : "w-2/7"}`}>
                      <span className="font-semibold text-foreground mb-1 flex-row">Owner <span className="text-red-600">*</span></span>
                      <input
                        type="text"
                        value={user.email}
                        disabled={true}
                        className="w-full px-4 h-10 border border-border rounded-lg disabled:bg-muted/50 disabled:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                      />
                    </div>
                    {/* Image */}
                    <div className="flex flex-col w-4/19">
                      <span className="font-semibold text-foreground mb-1">New Image</span>

                      <input
                        type="file"
                        className="hidden"
                        ref={fileInputRef}
                        onChange={(e) => { if (e.target.files && e.target.files[0]) setEditProduct({ ...editProduct, image: e.target.files[0] }); }}
                        accept="image/*"
                      />
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full flex items-center px-4 h-10 border border-border rounded-lg transition-all bg-background cursor-pointer overflow-hidden"
                      >
                        <FileImage size={16} className="shrink-0 text-muted-foreground" />
                        <span className="text-sm truncate text-muted-foreground flex-1 ml-2">
                          {editProduct.image ? editProduct.image.name : "Choose a picture..."}
                        </span>
                        {editProduct.image && (
                          <X
                            size={14}
                            className="hover:text-destructive shrink-0"
                            onClick={(e) => { e.stopPropagation(); setEditProduct({ ...editProduct, image: null }); if (fileInputRef.current) fileInputRef.current.value = ""; }}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                  {/* Description */}
                  <div className="flex items-center justify-between">
                    {/* Description */}
                    <div className="flex flex-col w-3/4">
                      <span className="font-semibold text-foreground mb-1">Description</span>
                      <input
                        type="text"
                        placeholder="7 methods to solve the problem of population growth."
                        value={editProduct.description}
                        onChange={(e) => setEditProduct({ ...editProduct, description: e.target.value })}
                        className="w-full px-4 h-10 border border-border rounded-lg disabled:bg-muted/50 disabled:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                      />
                    </div>
                    <div className="flex flex-col w-1/5">
                      <span className="font-semibold text-foreground mb-1 flex-row">Quantity <span className="text-red-600">*</span></span>
                      <input
                        type="text"
                        value={(editProduct.quantity >= 0) ? editProduct.quantity.toLocaleString() : ""}
                        onChange={(e) => {
                          const rawValue = e.target.value.replace(/,/g, "");
                          if (!isNaN(Number(rawValue))) {
                            setEditProduct({ ...editProduct, quantity: Number(rawValue) });
                          }
                        }}
                        className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all text-right"
                        required
                      />
                    </div>
                  </div>
                  {/* Physical */}
                  <div className="flex items-center justify-between">
                    {/* Weigth */}
                    <div className="flex flex-col w-1/5">
                      <span className="font-semibold text-foreground mb-1 flex-row">Weight <span className="text-red-600">*</span></span>
                      <div className="flex items-center">
                        <input
                          type="text"
                          value={(editProduct.weight > 0) ? editProduct.weight.toLocaleString() : ""}
                          onChange={(e) => {
                            const rawValue = e.target.value.replace(/,/g, "");
                            if (!isNaN(Number(rawValue))) {
                              setEditProduct({ ...editProduct, weight: Number(rawValue) });
                            }
                          }}
                          className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all text-right"
                          required
                        />
                        <span className="ml-2">g</span>
                      </div>
                    </div>
                    {/* Height */}
                    <div className="flex flex-col w-1/5">
                      <span className="font-semibold text-foreground mb-1">Height</span>
                      <div className="flex items-center">
                        <input
                          type="text"
                          value={(editProduct.height > 0) ? editProduct.height.toLocaleString() : ""}
                          onChange={(e) => {
                            const rawValue = e.target.value.replace(/,/g, "");
                            if (!isNaN(Number(rawValue))) {
                              setEditProduct({ ...editProduct, height: Number(rawValue) });
                            }
                          }}
                          className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all text-right"
                        />
                        <span className="ml-2">mm</span>
                      </div>
                    </div>
                    {/* Width */}
                    <div className="flex flex-col w-1/5">
                      <span className="font-semibold text-foreground mb-1">Width</span>
                      <div className="flex items-center">
                        <input
                          type="text"
                          value={(editProduct.width > 0) ? editProduct.width.toLocaleString() : ""}
                          onChange={(e) => {
                            const rawValue = e.target.value.replace(/,/g, "");
                            if (!isNaN(Number(rawValue))) {
                              setEditProduct({ ...editProduct, width: Number(rawValue) });
                            }
                          }}
                          className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all text-right"
                        />
                        <span className="ml-2">mm</span>
                      </div>
                    </div>
                    {/* Length */}
                    <div className="flex flex-col w-1/5">
                      <span className="font-semibold text-foreground mb-1">Length</span>
                      <div className="flex items-center">
                        <input
                          type="text"
                          value={(editProduct.length) ? editProduct.length.toLocaleString() : ""}
                          onChange={(e) => {
                            const rawValue = e.target.value.replace(/,/g, "");
                            if (!isNaN(Number(rawValue))) {
                              setEditProduct({ ...editProduct, length: Number(rawValue) });
                            }
                          }}
                          className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all text-right"
                        />
                        <span className="ml-2">mm</span>
                      </div>

                    </div>
                  </div>
                  {/* Price and Barcode and Status */}
                  <div className="flex items-center justify-between">
                    {/* Price */}
                    <div className="flex flex-col w-2/9">
                      <span className="font-semibold text-foreground mb-1 flex-row">Price <span className="text-red-600">*</span></span>
                      <div className="flex items-center">
                        <input
                          type="text"
                          value={(editProduct.price > 0) ? editProduct.price.toLocaleString() : ""}
                          onChange={(e) => {
                            const rawValue = e.target.value.replace(/,/g, "");
                            if (!isNaN(Number(rawValue))) {
                              setEditProduct({ ...editProduct, price: Number(rawValue) });
                            }
                          }}
                          className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all text-right"
                        />
                        <span className="ml-2">VND</span>
                      </div>
                    </div>
                    {/* Status */}
                    <div className="flex flex-col w-2/11">
                      <span className="font-semibold text-foreground mb-1 flex-row">Status <span className="text-red-600">*</span></span>
                      <div className="relative flex-1">
                        <select
                          value={editProduct.status}
                          onChange={(e) => setEditProduct({ ...editProduct, status: e.target.value })}
                          className={`w-full px-4 h-10 border border-border rounded-lg appearance-none focus:outline-none focus:ring-2 transition-all font-bold ${editProduct.status === "available" ? "text-green-600 bg-green-50/50" : "text-destructive bg-red-50/50"}`}
                        >
                          <option value="available" className="text-green-600 font-bold">Available</option>
                          <option value="deactivated" className="text-destructive font-bold">Deactivated</option>
                        </select>
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground">
                          <ChevronDown size={16} />
                        </div>
                      </div>
                    </div>
                    {/* Barcode */}
                    <div className="flex flex-col w-1/2">
                      <span className="font-semibold text-foreground mb-1">Barcode</span>
                      <div className="flex gap-4">
                        <input
                          type="text"
                          placeholder="Enter or generate barcode"
                          value={editProduct.barcode}
                          onChange={(e) => setEditProduct({ ...editProduct, barcode: e.target.value })}
                          className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-background"
                        />
                        <Button
                          onClick={() => {
                            const randomBarcode = Math.floor(Math.random() * 10000000000000).toString().padStart(13, '0');
                            setEditProduct({ ...editProduct, barcode: randomBarcode });
                          }}
                          variant={"outline"}
                          className="h-10 text-primary border-primary hover:bg-primary/5"
                        >
                          Generate
                        </Button>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between mb-6">
                    {/* Category */}
                    <div className="flex flex-col">
                      <span className="font-semibold text-foreground mb-1 flex-row">Category <span className="text-red-600">*</span></span>
                      <div className="flex flex-wrap gap-4">

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setEditProduct({ ...editProduct, category: -1 })}
                          disabled={state == "update"}
                          className={editProduct.category === -1 ? "border-primary text-primary hover:bg-transparent hover:text-primary" : "hover:border-primary hover:text-primary hover:bg-transparent"}
                        >
                          None
                        </Button>

                        {categories.map((c, key) => (
                          <Button
                            key={c}
                            variant="outline"
                            size="sm"
                            onClick={() => setEditProduct({ ...editProduct, category: key })}
                            disabled={state == "update"}
                            className={editProduct.category === key ? "border-primary text-primary hover:bg-transparent hover:text-primary" : "hover:border-primary hover:text-primary hover:bg-transparent"}
                            title={c}
                          >
                            {c}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </div>
                  {/* Book */}
                  {editProduct.category == Category.book &&
                    <>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-col w-14/23">
                          <span className="font-semibold text-foreground mb-1 flex-row">Authors <span className="text-red-600">*</span></span>
                          <input
                            type="text"
                            placeholder="Enter the authors' names, separated by commas. Ex: Ethan, Layla"
                            value={editProduct.authors}
                            onChange={(e) => setEditProduct({ ...editProduct, authors: e.target.value })}
                            className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-background"
                          />
                        </div>
                        <div className="flex flex-col w-1/3">
                          <span className="font-semibold text-foreground mb-1 flex-row">Publisher <span className="text-red-600">*</span></span>
                          <input
                            type="text"
                            placeholder="Sebastian Weber"
                            value={editProduct.publisher}
                            onChange={(e) => setEditProduct({ ...editProduct, publisher: e.target.value })}
                            className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-background"
                          />
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-col w-1/5">
                          <span className="font-semibold text-foreground mb-1 flex-row">Publication Date <span className="text-red-600">*</span></span>
                          <input
                            type="date"
                            value={formatDateForInput(editProduct.publicationDate)}
                            onChange={(e) => {
                              const selectedDate = new Date(e.target.value);
                              if (!isNaN(selectedDate.getTime())) setEditProduct({ ...editProduct, publicationDate: selectedDate })
                            }}
                            className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-background"
                          />
                        </div>
                        <div className="flex flex-col w-2/11">
                          <span className="font-semibold text-foreground mb-1 flex-row">Cover Type <span className="text-red-600">*</span></span>
                          <div className="relative flex-1">
                            <select
                              value={editProduct.coverType}
                              onChange={(e) => setEditProduct({ ...editProduct, coverType: e.target.value })}
                              className={`w-full px-4 h-10 border border-border rounded-lg appearance-none focus:outline-none focus:ring-2 focus:ring-primary transition-all font-medium`}
                            >
                              <option value="paperback" className="font-medium">Paperback</option>
                              <option value="hardcover" className="font-medium">Hardcover</option>
                            </select>
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground">
                              <ChevronDown size={16} />
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col w-4/25">
                          <span className="font-semibold text-foreground mb-1">Pages</span>
                          <input
                            type="text"
                            value={(editProduct.numberOfPages > 0) ? editProduct.numberOfPages.toLocaleString() : ""}
                            onChange={(e) => {
                              const rawValue = e.target.value.replace(/,/g, "");
                              if (!isNaN(Number(rawValue))) {
                                setEditProduct({ ...editProduct, numberOfPages: Number(rawValue) });
                              }
                            }}
                            className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all text-right"
                          />
                        </div>
                        <div className="flex flex-col w-4/25">
                          <span className="font-semibold text-foreground mb-1">Language</span>
                          <input
                            type="text"
                            placeholder="Gogogaga"
                            value={editProduct.language}
                            onChange={(e) => setEditProduct({ ...editProduct, language: e.target.value })}
                            className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-background"
                          />
                        </div>
                        <div className="flex flex-col w-4/25">
                          <span className="font-semibold text-foreground mb-1">Genre</span>
                          <input
                            type="text"
                            placeholder="Vanilla"
                            value={editProduct.genre}
                            onChange={(e) => setEditProduct({ ...editProduct, genre: e.target.value })}
                            className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-background"
                          />
                        </div>
                      </div>
                    </>
                  }
                  {/* Newspaper */}
                  {editProduct.category == Category.newspaper &&
                    <>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-col w-4/15">
                          <span className="font-semibold text-foreground mb-1 flex-row">Editor-in-Chief <span className="text-red-600">*</span></span>
                          <input
                            type="text"
                            placeholder="Steffen Klusmann"
                            value={editProduct.editorInChief}
                            onChange={(e) => setEditProduct({ ...editProduct, editorInChief: e.target.value })}
                            className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-background"
                          />
                        </div>
                        <div className="flex flex-col w-4/15">
                          <span className="font-semibold text-foreground mb-1 flex-row">Publisher <span className="text-red-600">*</span></span>
                          <input
                            type="text"
                            placeholder="Sebastian Weber"
                            value={editProduct.publisher}
                            onChange={(e) => setEditProduct({ ...editProduct, publisher: e.target.value })}
                            className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-background"
                          />
                        </div>
                        <div className="flex flex-col w-4/25">
                          <span className="font-semibold text-foreground mb-1">Issue Number</span>
                          <input
                            type="text"
                            placeholder="02/2026"
                            value={editProduct.issueNumber}
                            onChange={(e) => setEditProduct({ ...editProduct, issueNumber: e.target.value })}
                            className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-background"
                          />
                        </div>
                        <div className="flex flex-col w-4/25">
                          <span className="font-semibold text-foreground mb-1">ISSN</span>
                          <input
                            type="text"
                            placeholder="0038-7452"
                            value={editProduct.issn}
                            onChange={(e) => setEditProduct({ ...editProduct, issn: e.target.value })}
                            className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-background"
                          />
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-col w-1/5">
                          <span className="font-semibold text-foreground mb-1 flex-row">Publication Date <span className="text-red-600">*</span></span>
                          <input
                            type="date"
                            value={formatDateForInput(editProduct.publicationDate)}
                            onChange={(e) => {
                              const selectedDate = new Date(e.target.value);
                              if (!isNaN(selectedDate.getTime())) setEditProduct({ ...editProduct, publicationDate: selectedDate })
                            }}
                            className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-background"
                          />
                        </div>
                        <div className="flex flex-col w-4/25">
                          <span className="font-semibold text-foreground mb-1">Language</span>
                          <input
                            type="text"
                            placeholder="Gogogaga"
                            value={editProduct.language}
                            onChange={(e) => setEditProduct({ ...editProduct, language: e.target.value })}
                            className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-background"
                          />
                        </div>
                        <div className="flex flex-col w-1/7">
                          <span className="font-semibold text-foreground mb-1">Frequency</span>
                          <input
                            type="text"
                            placeholder="Weekly"
                            value={editProduct.publicationFrequency}
                            onChange={(e) => setEditProduct({ ...editProduct, publicationFrequency: e.target.value })}
                            className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-background"
                          />
                        </div>
                        <div className="flex flex-col w-4/11">
                          <span className="font-semibold text-foreground mb-1">Sections</span>
                          <input
                            type="text"
                            placeholder="Politics, Global, Business, Culture"
                            value={editProduct.sections}
                            onChange={(e) => setEditProduct({ ...editProduct, sections: e.target.value })}
                            className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-background"
                          />
                        </div>
                      </div>
                    </>
                  }
                  {/* CD */}
                  {editProduct.category == Category.cd &&
                    <>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-col w-4/5">
                          <span className="font-semibold text-foreground mb-1 flex-row">Artists <span className="text-red-600">*</span></span>
                          <input
                            type="text"
                            placeholder="Enter the artists' names, separated by commas. Ex: Ethan, Layla"
                            value={editProduct.artists}
                            onChange={(e) => setEditProduct({ ...editProduct, artists: e.target.value })}
                            className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-background"
                          />
                        </div>
                        <div className="flex flex-col w-4/25">
                          <span className="font-semibold text-foreground mb-1 flex-row">Genre <span className="text-red-600">*</span></span>
                          <input
                            type="text"
                            placeholder="Vanilla"
                            value={editProduct.genre}
                            onChange={(e) => setEditProduct({ ...editProduct, genre: e.target.value })}
                            className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-background"
                          />
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-col w-3/4">
                          <span className="font-semibold text-foreground mb-1 flex-row">Record Labels <span className="text-red-600">*</span></span>
                          <input
                            type="text"
                            placeholder="Enter the record labels, separated by commas. Ex: Parlophone, Atlantic"
                            value={editProduct.recordLabels}
                            onChange={(e) => setEditProduct({ ...editProduct, recordLabels: e.target.value })}
                            className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-background"
                          />
                        </div>
                        <div className="flex flex-col w-1/5">
                          <span className="font-semibold text-foreground mb-1">Release Date</span>
                          <input
                            type="date"
                            value={formatDateForInput(editProduct.releaseDate)}
                            onChange={(e) => {
                              const selectedDate = new Date(e.target.value);
                              if (!isNaN(selectedDate.getTime())) setEditProduct({ ...editProduct, releaseDate: selectedDate })
                            }}
                            className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-background"
                          />
                        </div>
                      </div>
                      <div className="flex flex-col w-full">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-foreground mb-1 flex-row">Track List <span className="text-red-600">*</span></span>
                          <button
                            type="button"
                            onClick={() => {
                              const updatedTracks = [...editProduct.tracksList, { title: "", length: 0 }];
                              setEditProduct({ ...editProduct, tracksList: updatedTracks });
                            }}
                            className="text-sm font-medium text-primary hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            + Add Track
                          </button>
                        </div>

                        <div className="space-y-2">
                          {editProduct.tracksList.map((track, index) => (
                            <div key={index} className="flex items-center gap-8 animate-in fade-in slide-in-from-top-1">
                              <span className="text-muted-foreground text-sm w-4">{index + 1}.</span>
                              <input
                                type="text"
                                placeholder="Track title"
                                value={track.title}
                                onChange={(e) => {
                                  const newTracks = [...editProduct.tracksList];
                                  newTracks[index].title = e.target.value;
                                  setEditProduct({ ...editProduct, tracksList: newTracks });
                                }}
                                className="flex-1 px-3 h-9 border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary bg-background text-sm"
                              />
                              <div className="flex items-center gap-2 w-32">
                                <input
                                  type="number"
                                  placeholder="Sec"
                                  value={track.length || ""}
                                  onChange={(e) => {
                                    const newTracks = [...editProduct.tracksList];
                                    newTracks[index].length = parseInt(e.target.value) || 0;
                                    setEditProduct({ ...editProduct, tracksList: newTracks });
                                  }}
                                  className="w-full px-4 h-9 border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-primary bg-background text-sm"
                                />
                                <span className="text-sm text-muted-foreground">s</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  const newTracks = editProduct.tracksList.filter((_, i) => i !== index);
                                  setEditProduct({ ...editProduct, tracksList: newTracks });
                                }}
                                className="p-2 text-muted-foreground hover:text-destructive transition-colors"
                              >
                                <X size={16} />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </>
                  }
                  {/* DVD */}
                  {editProduct.category == Category.dvd &&
                    <>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-col w-1/7">
                          <span className="font-semibold text-foreground mb-1 flex-row">Disc Type <span className="text-red-600">*</span></span>
                          <div className="relative flex-1">
                            <select
                              value={editProduct.discType}
                              onChange={(e) => setEditProduct({ ...editProduct, discType: e.target.value })}
                              className={`w-full px-4 h-10 border border-border rounded-lg appearance-none focus:outline-none focus:ring-2 focus:ring-primary transition-all font-medium`}
                            >
                              <option value="bluray" className="font-medium">Bluray</option>
                              <option value="hddvd" className="font-medium">HD-DVD</option>
                            </select>
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground">
                              <ChevronDown size={16} />
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col w-2/9">
                          <span className="font-semibold text-foreground mb-1 flex-row">Director <span className="text-red-600">*</span></span>
                          <input
                            type="text"
                            placeholder="Christopher Nolan"
                            value={editProduct.director}
                            onChange={(e) => setEditProduct({ ...editProduct, director: e.target.value })}
                            className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-background"
                          />
                        </div>
                        <div className="flex flex-col w-1/6">
                          <span className="font-semibold text-foreground mb-1 flex-row">Runtime <span className="text-red-600">*</span></span>
                          <div className="flex items-center">
                            <input
                              type="text"
                              value={(editProduct.runtime > 0) ? editProduct.runtime.toLocaleString() : ""}
                              onChange={(e) => {
                                const rawValue = e.target.value.replace(/,/g, "");
                                if (!isNaN(Number(rawValue))) {
                                  setEditProduct({ ...editProduct, runtime: Number(rawValue) });
                                }
                              }}
                              className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all text-right"
                            />
                            <span className="ml-2">min</span>
                          </div>
                        </div>
                        <div className="flex flex-col w-2/7">
                          <span className="font-semibold text-foreground mb-1 flex-row">Studio <span className="text-red-600">*</span></span>
                          <input
                            type="text"
                            placeholder="Warner Bros. Pictures"
                            value={editProduct.studio}
                            onChange={(e) => setEditProduct({ ...editProduct, studio: e.target.value })}
                            className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-background"
                          />
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex flex-col w-4/25">
                          <span className="font-semibold text-foreground mb-1 flex-row">Language <span className="text-red-600">*</span></span>
                          <input
                            type="text"
                            placeholder="Gogogaga"
                            value={editProduct.language}
                            onChange={(e) => setEditProduct({ ...editProduct, language: e.target.value })}
                            className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-background"
                          />
                        </div>
                        <div className="flex flex-col w-1/4">
                          <span className="font-semibold text-foreground mb-1 flex-row">Subtitles <span className="text-red-600">*</span></span>
                          <input
                            type="text"
                            placeholder="Vienamese, English"
                            value={editProduct.subtitles}
                            onChange={(e) => setEditProduct({ ...editProduct, subtitles: e.target.value })}
                            className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-background"
                          />
                        </div>
                        <div className="flex flex-col w-1/5">
                          <span className="font-semibold text-foreground mb-1">Release Date</span>
                          <input
                            type="date"
                            value={formatDateForInput(editProduct.releaseDate)}
                            onChange={(e) => {
                              const selectedDate = new Date(e.target.value);
                              if (!isNaN(selectedDate.getTime())) setEditProduct({ ...editProduct, releaseDate: selectedDate })
                            }}
                            className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-background"
                          />
                        </div>
                        <div className="flex flex-col w-4/25">
                          <span className="font-semibold text-foreground mb-1">Genre</span>
                          <input
                            type="text"
                            placeholder="Vanilla"
                            value={editProduct.genre}
                            onChange={(e) => setEditProduct({ ...editProduct, genre: e.target.value })}
                            className="w-full px-4 h-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary transition-all bg-background"
                          />
                        </div>
                      </div>
                    </>
                  }
                  <div className="mt-6 flex-col">
                    <Button
                      className="h-10 w-1/9 "
                      disabled={editingProduct}
                      onClick={handleSaveProduct}
                    >
                      {editingProduct ? "Saving..." : "Save"}
                    </Button>
                    {editProductStatus.type &&
                      <p className={`pt-2 text-xs font-medium animate-in fade-in duration-300 ${editProductStatus.type === "success" ? "text-green-600" : "text-red-600"}`}>
                        {editProductStatus.message}
                      </p>
                    }
                  </div>
                </div>
              </div>
            </div>
          }
        </div>
      </main>

      <Footer />
    </div>
  )
}

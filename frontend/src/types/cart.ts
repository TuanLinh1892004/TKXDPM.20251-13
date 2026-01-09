import { getProductById } from "@/api/product";
import Cookies from "js-cookie";

export const CART_KEY = 'tkxdph.aims.group13.cart';

export type CartItem = {
    _id: string;
    category: number;
    title: string;
    quantity: number;
    currentPrice: number;
    imageUrl: string;
    owner?: string;
    productQuantity?: number;
}

export class Cart {

    save(items: CartItem[]) {
        Cookies.set(CART_KEY, JSON.stringify(items));
    }

    get items(): CartItem[] {
        const raw = Cookies.get(CART_KEY);
        if (!raw || raw === 'undefined' || raw === 'null') return [];
        try {
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
            Cookies.remove(CART_KEY);
            return [];
        }
    }

    async fetch(): Promise<CartItem[]> {
        const currentItems = this.items;
        const items: CartItem[] = [];
        for (let i = 0; i < currentItems.length; i++) {
            try {
                const product = (await getProductById(currentItems[i]._id)).data;
                items.push({
                    _id: product._id,
                    title: product.coreDetails.title,
                    currentPrice: product.coreDetails.currentPrice,
                    quantity: currentItems[i].quantity,
                    imageUrl: (product.image && product.image.url) ? product.image.url : "/placeholder.svg",
                    category: product.category
                })
            } catch (error: any) {
                if (error?.response?.status !== 404) {
                    items.push(currentItems[i]);
                }
            }
        }
        this.save(items);
        return items;
    }

    add(item: CartItem) {
        const items = this.items;
        const index = items.findIndex(i => i._id === item._id);
        if (index >= 0) {
            items[index].quantity += item.quantity;
        } else {
            items.push(item);
        }
        this.save(items);
    }

    update(item: CartItem) {
        const items = this.items;
        const index = items.findIndex(i => i._id === item._id);
        if (index >= 0) {
            items[index] = item;
            this.save(items);
        }
    }

    remove(id: string) {
        this.save(this.items.filter(i => i._id !== id));
    }

    clear() {
        Cookies.remove(CART_KEY);
    }
}

export const cart = new Cart();
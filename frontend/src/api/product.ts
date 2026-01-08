import { getFullUrl } from "@/api/config";
import {
    BaseResponse,
    ProductResponse,
    BookResponse,
    NewspaperResponse,
    CDResponse,
    DVDResponse,
    ManagerResponse,
    ManagerAddStockRequest,
    BookRequest,
    NewspaperRequest,
    CDRequest,
    DVDRequest,
    SetStatusRequest,
    DeleteProductsRequest,
    Pagination
} from '@/types';

const BASE = "/api/v1/product";

export async function getManagerByEmail(email: string): Promise<BaseResponse<ManagerResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/manager/${email}`), {
        method: "GET",
        headers: {
            'ngrok-skip-browser-warning': 'true',
        }
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    return {
        data: await res.json(),
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function createBook(body: BookRequest, accessToken: string): Promise<BaseResponse<BookResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/create-product/0`), {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
            'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify(body)
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    return {
        data: await res.json(),
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function createNewspaper(body: NewspaperRequest, accessToken: string): Promise<BaseResponse<NewspaperResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/create-product/1`), {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
            'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify(body)
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    return {
        data: await res.json(),
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function createCD(body: CDRequest, accessToken: string): Promise<BaseResponse<CDResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/create-product/2`), {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
            'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify(body)
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    return {
        data: await res.json(),
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function createDVD(body: DVDRequest, accessToken: string): Promise<BaseResponse<DVDResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/create-product/3`), {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
            'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify(body)
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    return {
        data: await res.json(),
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function getProductsByCategory(category: number, skip: number = 0, limit: number = 10000000): Promise<BaseResponse<Pagination<BookResponse>>> {
    const res = await fetch(getFullUrl(`${BASE}/category/${category}?skip=${skip}&limit=${limit}`), {
        method: "GET",
        headers: {
            'ngrok-skip-browser-warning': 'true',
        }
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    const data = await res.json();
    return {
        data: {
            content: data,
            totalPages: 1,
            totalElements: data.length,
            last: (data.length < limit),
            first: (skip === 0),
            size: data.length,
            number: 0,
            numberOfElements: data.length,
            empty: (data.length == 0)
        },
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function getProductsByOwner(email: string, skip: number = 0, limit: number = 10000000): Promise<BaseResponse<Pagination<ProductResponse>>> {
    const res = await fetch(getFullUrl(`${BASE}/owner/${email}?skip=${skip}&limit=${limit}`), {
        method: "GET",
        headers: {
            'ngrok-skip-browser-warning': 'true',
        }
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    const data = await res.json();
    return {
        data: {
            content: data,
            totalPages: 1,
            totalElements: data.length,
            last: (data.length < limit),
            first: (skip === 0),
            size: data.length,
            number: 0,
            numberOfElements: data.length,
            empty: (data.length == 0)
        },
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function getProducts(skip: number = 0, limit: number = 10000000): Promise<BaseResponse<Pagination<ProductResponse>>> {
    const res = await fetch(getFullUrl(`${BASE}/products?skip=${skip}&limit=${limit}`), {
        method: "GET",
        headers: {
            'ngrok-skip-browser-warning': 'true',
        }
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    const data = await res.json();
    return {
        data: {
            content: data,
            totalPages: 1,
            totalElements: data.length,
            last: (data.length < limit),
            first: (skip === 0),
            size: data.length,
            number: 0,
            numberOfElements: data.length,
            empty: (data.length == 0)
        },
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function getProductsByIds(ids: string[]): Promise<BaseResponse<Pagination<ProductResponse | undefined>>> {
    const res = await fetch(getFullUrl(`${BASE}/ids`), {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify({ ids: ids })
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    const data = await res.json();
    return {
        data: {
            content: data,
            totalPages: 1,
            totalElements: data.length,
            last: true,
            first: true,
            size: data.length,
            number: 0,
            numberOfElements: data.length,
            empty: (data.length == 0)
        },
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function getBookById(id: string): Promise<BaseResponse<BookResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/product/${id}`), {
        method: "GET",
        headers: {
            'ngrok-skip-browser-warning': 'true',
        }
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    return {
        data: await res.json(),
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function getNewspaperById(id: string): Promise<BaseResponse<NewspaperResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/product/${id}`), {
        method: "GET",
        headers: {
            'ngrok-skip-browser-warning': 'true',
        }
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    return {
        data: await res.json(),
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function getCDById(id: string): Promise<BaseResponse<CDResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/product/${id}`), {
        method: "GET",
        headers: {
            'ngrok-skip-browser-warning': 'true',
        }
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    return {
        data: await res.json(),
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function getDVDById(id: string): Promise<BaseResponse<DVDResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/product/${id}`), {
        method: "GET",
        headers: {
            'ngrok-skip-browser-warning': 'true',
        }
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    return {
        data: await res.json(),
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function getProductById(id: string): Promise<BaseResponse<ProductResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/product/${id}`), {
        method: "GET",
        headers: {
            'ngrok-skip-browser-warning': 'true',
        }
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    return {
        data: await res.json(),
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function updateBook(id: string, body: BookRequest, accessToken: string): Promise<BaseResponse<BookResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/update-product/${id}`), {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
            'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify(body)
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    return {
        data: await res.json(),
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function updateNewspaper(id: string, body: NewspaperRequest, accessToken: string): Promise<BaseResponse<NewspaperResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/update-product/${id}`), {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
            'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify(body)
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    return {
        data: await res.json(),
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function updateCD(id: string, body: CDRequest, accessToken: string): Promise<BaseResponse<CDResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/update-product/${id}`), {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
            'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify(body)
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    return {
        data: await res.json(),
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function updateDVD(id: string, body: DVDRequest, accessToken: string): Promise<BaseResponse<DVDResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/update-product/${id}`), {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
            'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify(body)
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    return {
        data: await res.json(),
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function setStatus(id: string, body: SetStatusRequest, accessToken: string): Promise<BaseResponse<ProductResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/set-status/${id}`), {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
            'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify(body)
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    return {
        data: await res.json(),
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function productManagerAddStock(id: string, body: ManagerAddStockRequest, accessToken: string): Promise<BaseResponse<ProductResponse>> {
    const res = await fetch(getFullUrl(`${BASE}/add-stock/${id}`), {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
            'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify(body)
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    return {
        data: await res.json(),
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function deleteProducts(body: DeleteProductsRequest, accessToken: string): Promise<BaseResponse<string>> {
    const res = await fetch(getFullUrl(`${BASE}/delete-product`), {
        method: "DELETE",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
            'ngrok-skip-browser-warning': 'true',
        },
        body: JSON.stringify(body)
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    return {
        data: await res.text(),
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function getProductsWithAdditional(category: number, title: string, min: number = 0, max: number = 1e15, skip: number = 0, limit: number = 10000000): Promise<BaseResponse<Pagination<ProductResponse>>> {
    const res = await fetch(getFullUrl(`${BASE}/additional/${category}?title=${title}&min=${min}&max=${max}&skip=${skip}&limit=${limit}`), {
        method: "GET",
        headers: {
            'ngrok-skip-browser-warning': 'true',
        }
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    const data = await res.json();
    return {
        data: {
            content: data,
            totalPages: 1,
            totalElements: data.length,
            last: (data.length < limit),
            first: (skip === 0),
            size: data.length,
            number: 0,
            numberOfElements: data.length,
            empty: (data.length == 0)
        },
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function getRandomProducts(category: number, limit: number = 10000000): Promise<BaseResponse<Pagination<ProductResponse>>> {
    const res = await fetch(getFullUrl(`${BASE}/random/${category}?limit=${limit}`), {
        method: "GET",
        headers: {
            'ngrok-skip-browser-warning': 'true',
        }
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    const data = await res.json();
    return {
        data: {
            content: data,
            totalPages: 1,
            totalElements: data.length,
            last: (data.length < limit),
            first: true,
            size: data.length,
            number: 0,
            numberOfElements: data.length,
            empty: (data.length == 0)
        },
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}

export async function changeImage(id: string, imageFile: File, accessToken: string): Promise<BaseResponse<ProductResponse>> {
    const formData = new FormData();
    formData.append("image", imageFile);

    const res = await fetch(getFullUrl(`${BASE}/change-image/${id}`), {
        method: "POST",
        headers: {
            Authorization: `Bearer ${accessToken}`,
            'ngrok-skip-browser-warning': 'true',
        },
        body: formData
    });
    if (!res.ok) {
        const err = await res.text();
        let msg: any = err;
        try {
            msg = JSON.parse(err);
            if (msg.message) msg = msg.message
        } catch (error) {}
        throw new Error(msg);
    }
    return {
        data: await res.json(),
        code: res.status,
        message: res.statusText,
        success: res.ok
    }
}
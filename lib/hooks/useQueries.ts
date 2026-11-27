import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../store/auth';
import {
  productsApi,
  categoriesApi,
  ordersApi,
  partnersApi,
  adminProductsApi,
  adminCategoriesApi,
  adminOrdersApi,
  adminUsersApi,
  adminPartnersApi,
} from '../api/api';
import type {
  ProductCreate,
  ProductUpdate,
  CategoryCreate,
  CategoryUpdate,
  OrderCreate,
  OrderUpdate,
  PartnerCreate,
  PartnerUpdate,
} from '../api/types';

// ============================================
// PRODUCTS
// ============================================

export const useProducts = () => {
  return useQuery({
    queryKey: ['products'],
    queryFn: () => productsApi.getAll(),
    staleTime: 10 * 60 * 1000, // 10 minutes - products don't change often
  });
};

export const useProduct = (id: string) => {
  return useQuery({
    queryKey: ['products', id],
    queryFn: () => productsApi.getById(id),
    enabled: !!id,
  });
};

export const useBestSellers = () => {
  return useQuery({
    queryKey: ['products', 'best-sellers'],
    queryFn: () => productsApi.getBestSellers(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
};

// ============================================
// ADMIN PRODUCTS
// ============================================

export const useAdminProducts = () => {
  return useQuery({
    queryKey: ['admin', 'products'],
    queryFn: () => adminProductsApi.getAll(),
  });
};

export const useCreateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ data, imageFile }: { data: ProductCreate; imageFile?: File }) =>
      adminProductsApi.create(data, imageFile),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};

export const useUpdateProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data, imageFile }: { id: string; data: ProductUpdate; imageFile?: File }) =>
      adminProductsApi.update(id, data, imageFile),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};

export const useDeleteProduct = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => adminProductsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'products'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};

// ============================================
// CATEGORIES
// ============================================

export const useCategories = () => {
  return useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.getAll(),
    staleTime: 15 * 60 * 1000, // 15 minutes - categories rarely change
  });
};

// ============================================
// ADMIN CATEGORIES
// ============================================

export const useCreateCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CategoryCreate) => adminCategoriesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
};

export const useUpdateCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: CategoryUpdate }) =>
      adminCategoriesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
};

export const useDeleteCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => adminCategoriesApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['categories'] });
    },
  });
};

// ============================================
// ORDERS
// ============================================

export const useOrders = () => {
  // Only a signed-in shopper has orders; asking without a login is a 401.
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  return useQuery({
    queryKey: ['orders'],
    queryFn: () => ordersApi.getAll(),
    enabled: isAuthenticated,
  });
};

export const useCreateOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: OrderCreate) => ordersApi.create(data),
    // Also after a failure: "not enough stock" means the shown stock is out of date.
    onSettled: () => {
      // The order list changed, and so did the stock of what was bought.
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
  });
};

// ============================================
// ADMIN ORDERS
// ============================================

export const useAdminOrders = () => {
  return useQuery({
    queryKey: ['admin', 'orders'],
    queryFn: () => adminOrdersApi.getAll(),
  });
};

export const useUpdateOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: OrderUpdate }) =>
      adminOrdersApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
    },
  });
};

// ============================================
// ADMIN USERS
// ============================================

export const useAdminUsers = () => {
  return useQuery({
    queryKey: ['admin', 'users'],
    queryFn: () => adminUsersApi.getAll(),
  });
};

// ============================================
// PARTNERS (Public)
// ============================================

export const usePartners = () => {
  return useQuery({
    queryKey: ['partners'],
    queryFn: () => partnersApi.getAll(),
    staleTime: 15 * 60 * 1000, // 15 minutes - partners rarely change
  });
};

export const useCreatePartner = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: PartnerCreate) => adminPartnersApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partners'] });
    },
  });
};

export const useUpdatePartner = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: PartnerUpdate }) =>
      adminPartnersApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partners'] });
    },
  });
};

export const useDeletePartner = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => adminPartnersApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['partners'] });
    },
  });
};

// ============================================
// AUTH
// ============================================


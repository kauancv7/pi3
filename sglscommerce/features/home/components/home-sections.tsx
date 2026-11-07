"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

import { Container } from "@/components/layout/Container";
import { Card, CardContent } from "@/components/ui/card";
import { ProductGrid } from "@/features/products/components/product-grid";
import { Typography } from "@/components/ui/typography";
import { getPublicProducts } from "@/features/products/services/product-service";
import type { Product } from "@/features/products/types/product";

const banners = [
  {
    image: "/images/temp/prod-1.jpeg",
    title: "Banner 1",
  },
  {
    image: "/images/temp/prod-2.jpeg",
    title: "Banner 2",
  },
  {
    image: "/images/temp/prod-3.jpeg",
    title: "Banner 3",
  },
];

export function HomeHero() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % banners.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  return (
    <section
      className="relative h-[400px] w-full overflow-hidden border-b border-[#e2ddd5] bg-[#231c19] sm:h-[500px] lg:h-[550px]"
      aria-label="Carrossel de Destaques"
    >
      <div className="absolute inset-0 z-0">
        {banners.map((banner, index) => (
          <div
            key={banner.image}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              index === currentSlide
                ? "z-10 opacity-100"
                : "z-0 opacity-0"
            }`}
          >
            <Image
              src={banner.image}
              alt={banner.title}
              fill
              className="object-cover object-center"
              priority={index === 0}
            />
          </div>
        ))}
      </div>

      <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 gap-2">
        {banners.map((banner, index) => (
          <button
            key={banner.image}
            onClick={() => setCurrentSlide(index)}
            className={`h-2.5 rounded-full shadow-md transition-all ${
              index === currentSlide
                ? "w-8 bg-[#8b4513]"
                : "w-2.5 bg-white/60 hover:bg-white"
            }`}
            aria-label={`Ir para slide ${index + 1}`}
          />
        ))}
      </div>
    </section>
  );
}

export function StoreBenefits() {
  const benefits = [
    {
      icon: TruckIcon,
      title: "FRETE GRÁTIS",
      desc: "Acima de R$ 199 para todo o Brasil",
    },
    {
      icon: CreditCardIcon,
      title: "ATÉ 6X SEM JUROS",
      desc: "Nos principais cartões de crédito",
    },
    {
      icon: RefreshIcon,
      title: "TROCA FACILITADA",
      desc: "Primeira troca grátis em até 30 dias",
    },
    {
      icon: ShieldIcon,
      title: "COMPRA SEGURA",
      desc: "Ambiente blindado e criptografado",
    },
  ];

  return (
    <section
      className="border-b border-[#e2ddd5] bg-white py-6"
      aria-label="Benefícios da loja"
    >
      <Container>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {benefits.map((benefit) => {
            const Icon = benefit.icon;

            return (
              <div
                key={benefit.title}
                className="flex items-center gap-3.5 border border-[#e2ddd5] bg-[#f8f9fa] p-4 transition-colors hover:border-[#8b4513]"
              >
                <Icon className="size-6 shrink-0 text-[#8b4513]" />

                <div>
                  <h4 className="text-xs font-black uppercase tracking-wider text-[#231c19]">
                    {benefit.title}
                  </h4>
                  <p className="mt-0.5 text-[11px] text-[#7c726b]">
                    {benefit.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

type StoreCategory = {
  name: string;
  image?: Product["image"];
  productCount: number;
};

function obterRotaCategoria(nome: string): string {
  const nomeNormalizado = nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();

  // Reconhece "Casacos", "CASACOS", "Casacos e Jaquetas" etc.
  if (nomeNormalizado.includes("casac")) {
    return "/categorias/casacos";
  }

  if (nomeNormalizado.includes("mascul")) {
    return "/categorias/masculino";
  }

  if (nomeNormalizado.includes("feminin")) {
    return "/categorias/feminino";
  }

  if (nomeNormalizado.includes("acessor")) {
    return "/categorias/acessorios";
  }

  return "/products";
}

export function CategorySection() {
  const [categories, setCategories] = useState<StoreCategory[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    let isCurrentRequest = true;

    getPublicProducts()
      .then((products) => {
        if (!isCurrentRequest) return;

        const groupedCategories = new Map<string, StoreCategory>();

        products.forEach((product) => {
          const name = product.category.trim();
          if (!name) return;

          const key = name
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .toLowerCase();
          const current = groupedCategories.get(key);

          groupedCategories.set(key, {
            name,
            image: current?.image ?? product.image,
            productCount: (current?.productCount ?? 0) + 1,
          });
        });

        setCategories(Array.from(groupedCategories.values()).slice(0, 4));
      })
      .catch((loadError: unknown) => {
        console.error("Erro ao carregar categorias:", loadError);
        if (isCurrentRequest) setError(true);
      })
      .finally(() => {
        if (isCurrentRequest) setIsLoading(false);
      });

    return () => {
      isCurrentRequest = false;
    };
  }, []);

  return (
    <section
      id="categories"
      className="bg-[#f8f9fa] py-16 sm:py-20"
      aria-labelledby="categories-title"
    >
      <Container>
        <div className="flex flex-col justify-between gap-4 border-b border-[#e2ddd5] pb-4 sm:flex-row sm:items-end">
          <div>
            <Typography
              as="p"
              variant="label"
              className="text-[11px] font-black uppercase tracking-widest text-[#8b5e3c]"
            >
              Coleções Exclusivas
            </Typography>

            <Typography
              id="categories-title"
              variant="h2"
              className="mt-1 text-2xl font-black uppercase text-[#231c19] sm:text-3xl"
            >
              Navegue por Categorias
            </Typography>
          </div>

          <Link
            href="/products"
            className="text-xs font-bold uppercase tracking-wider text-[#2d221e] hover:text-[#8b4513]"
          >
            Ver todo o catálogo →
          </Link>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {isLoading && <p className="text-sm text-[#7c726b]">Carregando categorias...</p>}
          {!isLoading && error && <p className="text-sm text-[#b93826]">Não foi possível carregar as categorias.</p>}
          {!isLoading && !error && categories.map((category) => {
            const rota = obterRotaCategoria(category.name);

            return (
              <Link
                key={category.name}
                href={rota}
                className="group block"
              >
                <Card className="h-full overflow-hidden rounded-none border border-[#e2ddd5] bg-white transition-all duration-200 hover:border-[#2d221e] hover:shadow-card">
                  <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden bg-[#f3f1ed]">
                    {category.image?.src ? (
                      <img
                        src={category.image.src}
                        alt={category.image.alt}
                        className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <span className="text-lg font-black text-[#7c726b]">{category.name.slice(0, 2)}</span>
                    )}

                    <div className="absolute inset-0 bg-[#231c19]/25 transition-colors group-hover:bg-[#231c19]/10" />

                    <span className="absolute bottom-2 left-2 bg-[#2d221e] px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-[#f8f9fa]">
                      Lojas Stuart
                    </span>
                  </div>

                  <CardContent className="p-4">
                    <Typography
                      variant="h3"
                      className="text-sm font-black uppercase tracking-tight text-[#231c19] transition-colors group-hover:text-[#8b4513]"
                    >
                      {category.name}
                    </Typography>

                    <Typography variant="small" className="mt-1 text-xs text-[#7c726b]">
                      {category.productCount} {category.productCount === 1 ? "produto disponível" : "produtos disponíveis"}
                    </Typography>

                    <p className="mt-3 text-[10px] font-bold uppercase tracking-wider text-[#8b4513]">
                      Explorar coleção →
                    </p>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}

export function FeaturedProductsSection() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isCurrentRequest = true;

    getPublicProducts()
      .then((publicProducts) => {
        if (isCurrentRequest) {
          setProducts(publicProducts.slice(0, 4));
        }
      })
      .catch((loadError: unknown) => {
        console.error("Erro ao carregar produtos em destaque:", loadError);
        if (isCurrentRequest) {
          setError(true);
        }
      })
      .finally(() => {
        if (isCurrentRequest) {
          setIsLoading(false);
        }
      });

    return () => {
      isCurrentRequest = false;
    };
  }, [reloadKey]);

  return (
    <section
      id="featured-products"
      className="border-y border-[#e2ddd5] bg-white py-16 sm:py-20"
      aria-labelledby="featured-products-title"
    >
      <Container>
        <div className="flex flex-col justify-between gap-4 border-b border-[#e2ddd5] pb-4 sm:flex-row sm:items-end">
          <div>
            <Typography
              as="p"
              variant="label"
              className="text-[11px] font-black uppercase tracking-widest text-[#8b5e3c]"
            >
              Destaques
            </Typography>

            <Typography
              id="featured-products-title"
              variant="h2"
              className="mt-1 text-2xl font-black uppercase text-[#231c19] sm:text-3xl"
            >
              Mais Vendidos & Favoritos
            </Typography>
          </div>

          <Link
            href="/products"
            className="text-xs font-bold uppercase tracking-wider text-[#2d221e] hover:text-[#8b4513]"
          >
            Ver todas as opções →
          </Link>
        </div>

        <div className="mt-8">
          {isLoading && (
            <p role="status" className="text-sm text-[#7c726b]">
              Carregando produtos...
            </p>
          )}
          {!isLoading && error && (
            <div role="alert" className="space-y-3 text-sm text-[#7c726b]">
              <p>Não foi possível carregar os produtos. Tente novamente.</p>
              <button
                type="button"
                onClick={() => {
                  setIsLoading(true);
                  setError(false);
                  setReloadKey((key) => key + 1);
                }}
                className="border border-[#2d221e] px-4 py-2 font-bold text-[#2d221e] transition-colors hover:bg-[#2d221e] hover:text-white"
              >
                Tentar novamente
              </button>
            </div>
          )}
          {!isLoading && !error && products.length === 0 && (
            <p className="text-sm text-[#7c726b]">
              Nenhum produto disponível no momento.
            </p>
          )}
          {!isLoading && !error && products.length > 0 && (
            <ProductGrid products={products} />
          )}
        </div>
      </Container>
    </section>
  );
}

export function PromoBannersSection() {
  return null;
}

export function NewsletterSection() {
  return null;
}

export function HomeCta() {
  return null;
}

function TruckIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.75"
      viewBox="0 0 24 24"
    >
      <path d="M10 17h4V5H2v12h3" />
      <path d="M20 17h2v-3.34a4 4 0 0 0-1.17-2.83L19 9h-5v8h1" />
      <circle cx="7.5" cy="17.5" r="2.5" />
      <circle cx="17.5" cy="17.5" r="2.5" />
    </svg>
  );
}

function CreditCardIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.75"
      viewBox="0 0 24 24"
    >
      <rect width="20" height="14" x="2" y="5" rx="2" />
      <line x1="2" x2="22" y1="10" y2="10" />
    </svg>
  );
}

function RefreshIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.75"
      viewBox="0 0 24 24"
    >
      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
      <path d="M16 21h5v-5" />
    </svg>
  );
}

function ShieldIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.75"
      viewBox="0 0 24 24"
    >
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}

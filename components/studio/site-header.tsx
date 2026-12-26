"use client"

import { FolderIcon, SearchIcon } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"

import { LinkButton } from "@/components/studio/link-button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Kbd } from "@/components/ui/kbd"
import { NAV } from "@/lib/studio"

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 rounded-lg">
      <span className="grid size-8 place-items-center rounded-lg bg-white text-black">
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="size-4"
          aria-hidden="true"
        >
          <circle cx="8" cy="8" r="6.5" />
          <circle cx="8" cy="8" r="1.5" fill="currentColor" stroke="none" />
        </svg>
      </span>
      <span className="text-base font-bold">OpenStudio</span>
    </Link>
  )
}

export function SiteHeader() {
  const path = usePathname()
  const isActive = (href: string) => (href === "/" ? path === "/" : path.startsWith(href))

  return (
    <header className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-2 px-4 py-3">
      <Logo />
      <nav
        aria-label="Navigation principale"
        className="order-last -mx-1 flex w-full gap-1 overflow-x-auto px-1 md:order-none md:mx-0 md:w-auto md:p-0"
      >
        {NAV.map((item) => (
          <LinkButton
            key={item.href}
            href={item.href}
            aria-current={isActive(item.href) ? "page" : undefined}
            variant={isActive(item.href) ? "secondary" : "ghost"}
            className={isActive(item.href) ? "px-3" : "text-muted-foreground px-3"}
          >
            {item.label}
          </LinkButton>
        ))}
      </nav>
      <div className="ml-auto flex items-center gap-2.5">
        <InputGroup className="bg-card hidden h-9 w-55 lg:flex">
          <InputGroupInput type="search" placeholder="Rechercher" aria-label="Rechercher" />
          <InputGroupAddon className="pl-3">
            <SearchIcon />
          </InputGroupAddon>
          <InputGroupAddon align="inline-end" className="gap-1">
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </InputGroupAddon>
        </InputGroup>
        <Button variant="secondary" size="icon-lg" className="lg:hidden" aria-label="Rechercher">
          <SearchIcon />
        </Button>
        <LinkButton href="/video/history" variant="secondary" size="lg" className="px-3 font-semibold">
          <FolderIcon className="fill-primary text-primary" />
          Médias
        </LinkButton>
        <Avatar className="ring-primary ring-offset-background size-8 ring-[1.5px] ring-offset-2">
          <AvatarFallback
            className="bg-linear-to-br from-[#d6f56a] to-[#9ed052]"
            aria-label="Ton compte"
            role="img"
          />
        </Avatar>
      </div>
    </header>
  )
}

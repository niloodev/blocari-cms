'use client'

import {
    ImageButton,
    MenuTitle,
    AddButton,
} from '@/modules/editor/components/atoms'
import { UnsavedChangesModal } from '@/modules/editor/components/molecules'
import { usePagesMenu } from './PagesMenu.hook'
import { motion } from 'motion/react'
import { Input, Spinner } from '@/shared/libs/heroui'

export function PagesMenu() {
    const {
        pages,
        pageId,
        handleSelectPage,
        isConfirmingDiscard,
        handleDiscardDraft,
        handleKeepDraft,
        isLoading,
        search,
        setSearch,
    } = usePagesMenu()

    return (
        <div className="menu-wrapper">
            <UnsavedChangesModal
                isOpen={isConfirmingDiscard}
                onClose={handleKeepDraft}
                onConfirm={handleDiscardDraft}
            />
            <MenuTitle>
                Páginas
                {isLoading && (
                    <Spinner
                        data-testid="pages-menu-loading-spinner"
                        size="sm"
                        variant="gradient"
                    />
                )}
                <Input
                    type="text"
                    size="sm"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Buscar..."
                />
            </MenuTitle>
            <div className="scrollable-wrapper">
                <div className="flex flex-wrap justify-between pr-[2px] gap-[12px]">
                    <AddButton
                        className={`mb-[18px] ${!pageId ? 'border-primary border-solid border-[2px]' : ''}`}
                        onPress={() => handleSelectPage()}
                        isDisabled={!pageId}
                        aria-label="Adicionar página"
                    />
                    {pages?.map(page => (
                        <motion.div
                            key={page._id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                        >
                            <ImageButton
                                name={page.title}
                                image={{
                                    src:
                                        page.opengraphImage ||
                                        '/page_placeholder.png',
                                    width: 150,
                                    height: 150,
                                }}
                                selected={pageId === page._id}
                                onPress={() => handleSelectPage(page._id)}
                            />
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    )
}

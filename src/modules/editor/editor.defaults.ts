import { IPage } from '@/core/models/pages'

/** Separado do editor.config, que importa os campos e, por eles, os hooks. */
export const rootDefaultProps: Partial<Omit<IPage, 'content'>> = {
    title: '',
    slug: '',
    dynamicAdaptor: '',
    description: '',
    canonical: '',
    opengraphImage: '',
}

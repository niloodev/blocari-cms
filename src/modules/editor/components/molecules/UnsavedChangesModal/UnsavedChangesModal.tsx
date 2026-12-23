import {
    Button,
    Modal,
    ModalBody,
    ModalContent,
    ModalFooter,
    ModalHeader,
} from '@/shared/libs/heroui'
import { UnsavedChangesModalProps } from './UnsavedChangesModal.types'

export function UnsavedChangesModal({
    isOpen,
    onClose,
    onConfirm,
}: UnsavedChangesModalProps) {
    return (
        <Modal isOpen={isOpen} onClose={onClose}>
            <ModalContent>
                <ModalHeader>Sair sem publicar?</ModalHeader>
                <ModalBody>
                    <p>
                        Esta página tem alterações que ainda não foram
                        publicadas. Se você sair agora, elas serão perdidas.
                    </p>
                </ModalBody>
                <ModalFooter>
                    <Button variant="ghost" onPress={onClose}>
                        Continuar editando
                    </Button>
                    <Button color="danger" variant="ghost" onPress={onConfirm}>
                        Descartar e sair
                    </Button>
                </ModalFooter>
            </ModalContent>
        </Modal>
    )
}

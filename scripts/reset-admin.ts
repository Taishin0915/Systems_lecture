import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
    console.log('管理者ユーザーをリセットします...')

    // 既存のadminユーザーを削除
    try {
        const deleted = await prisma.user.delete({
            where: { username: 'admin' },
        })
        console.log(`既存の管理者ユーザーを削除しました: ${deleted.username}`)
    } catch (e) {
        console.log('既存の管理者ユーザーは見つかりませんでした（または削除済み）')
    }

    // 新しく作成
    const passwordHash = await bcrypt.hash('admin123', 10)
    await prisma.user.create({
        data: {
            username: 'admin',
            email: 'admin@library.com',
            passwordHash,
            role: 'admin',
        },
    })

    console.log('管理者ユーザーを再作成しました')
    console.log('User: admin')
    console.log('Pass: admin123')
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })

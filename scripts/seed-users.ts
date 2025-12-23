
import { PrismaClient } from '@prisma/client'
import * as bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
    console.log('ユーザーデータの生成を開始します...')

    // 全員共通のパスワード 'password123' をハッシュ化
    const salt = await bcrypt.genSalt(10)
    const passwordHash = await bcrypt.hash('password123', salt)

    // 1. 一般ユーザー (20名)
    console.log('一般ユーザーを作成中...')
    for (let i = 1; i <= 20; i++) {
        const username = `student${i}`
        const email = `student${i}@library.test` // テスト用ドメイン

        // upsert: 既に存在すれば何もしない、なければ作成
        await prisma.user.upsert({
            where: { username },
            update: {},
            create: {
                username,
                email,
                passwordHash,
                role: 'user', // 一般権限
            },
        })
    }

    // 2. 管理者ユーザー (5名)
    console.log('管理者ユーザーを作成中...')
    for (let i = 1; i <= 5; i++) {
        const username = `librarian${i}`
        const email = `librarian${i}@library.test`

        await prisma.user.upsert({
            where: { username },
            update: {},
            create: {
                username,
                email,
                passwordHash,
                role: 'admin', // 管理者権限
            },
        })
    }

    console.log('=============================================')
    console.log('✅ データ生成完了')
    console.log('一般ユーザー: student1 〜 student20')
    console.log('管理者ユーザー: librarian1 〜 librarian5')
    console.log('共通パスワード: password123')
    console.log('=============================================')
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })

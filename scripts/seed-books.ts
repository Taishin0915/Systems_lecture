
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// サンプルデータの素材
const titles = [
    'プログラミング入門', 'Webデザインの基本', 'データベース設計論', 'AIと未来', 'クラウドコンピューティング',
    'セキュリティの教科書', 'ネットワーク技術', 'アルゴリズム図鑑', '開発効率化ガイド', 'チーム開発の極意',
    '心理学とUI', 'マーケティング戦略', '起業の科学', 'リーダーシップ論', 'ゼロから始めるJavaScript',
    'Pythonデータ分析', 'Rust実践入門', 'Go言語パーフェクトガイド', 'Docker/Kubernetes実践', 'React完全マスター'
]

const authors = [
    '山田太郎', '鈴木一郎', '佐藤花子', '田中次郎', '高橋美咲',
    '伊藤健太', '渡辺直樹', '中村優子', '小林誠', '加藤あゆみ',
    'O.Reilly', 'Donald Knuth', 'Linus Torvalds', 'Ada Lovelace', 'Grace Hopper'
]

const publishYears = [2020, 2021, 2022, 2023, 2024, 2019, 2018]

function getRandomItem<T>(array: T[]): T {
    return array[Math.floor(Math.random() * array.length)]
}

function getRandomInt(min: number, max: number): number {
    return Math.floor(Math.random() * (max - min + 1)) + min
}

async function main() {
    console.log('書籍データの生成を開始します...')
    const books = []

    for (let i = 1; i <= 150; i++) {
        const titleBase = getRandomItem(titles)
        const author = getRandomItem(authors)
        // タイトルが重複しないように番号をつける場合もあるが、今回はランダム組み合わせで
        // 少しバリエーションを出すために接尾辞をつける
        const suffix = ['Vol.1', 'Vol.2', '入門', '実践編', '上級編', '2024年版', '改訂版', ''][getRandomInt(0, 7)]
        const title = `${titleBase} ${suffix}`.trim()

        // ISBN風のランダム文字列 (978-4-xxxx-xxxx-x)
        const isbn = `978-4-${getRandomInt(1000, 9999)}-${getRandomInt(1000, 9999)}-${getRandomInt(0, 9)}`

        books.push({
            title: title,
            author: author,
            isbn: isbn,
            publicationDate: new Date(`${getRandomItem(publishYears)}-01-01`),
            totalCopies: getRandomInt(1, 10), // 1〜10冊の在庫
            availableCopies: 0, // あとでtotalと同じにする
        })
    }

    // 作成したデータをDBに挿入
    // availableCopies は totalCopies と同じ値で初期化
    let count = 0
    for (const book of books) {
        // 同じISBNが既に存在する場合はスキップまたは少し変えるなどの処理が必要だが、
        // createManyを使わずループで入れてエラーハンドリングする
        try {
            await prisma.book.create({
                data: {
                    ...book,
                    availableCopies: book.totalCopies
                }
            })
            count++
        } catch (e) {
            // ISBN重複などでエラーになったらスルー（確率は低いが）
            // あるいはISBNを再生成するなどが考えられるが今回はスキップ
            console.log(`Skipped duplicate or error: ${book.title}`)
        }
    }

    console.log(`${count} 冊の書籍データを追加しました！`)
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })

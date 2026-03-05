'use client'
import { useState, useEffect, useRef } from 'react'
import styles from './MiniGame.module.css'

const ITEMS = ['🍅', '🥬', '🥕', '🍯', '🥚', '🌽', '🥭', '🍆']

function generateItem(id) {
    return {
        id,
        emoji: ITEMS[Math.floor(Math.random() * ITEMS.length)],
        x: Math.random() * 80 + 5,
        speed: Math.random() * 1.5 + 0.8,
        size: Math.random() * 20 + 30,
        y: -10,
    }
}

export default function MiniGame({ coins, setCoins }) {
    const [gameState, setGameState] = useState('idle') // idle | playing | done
    const [items, setItems] = useState([])
    const [score, setScore] = useState(0)
    const [timeLeft, setTimeLeft] = useState(30)
    const [tapped, setTapped] = useState([]) // ids of recently tapped items (animate)
    const animFrameRef = useRef(null)
    const lastTimeRef = useRef(null)
    const nextIdRef = useRef(0)
    const spawnTimerRef = useRef(0)
    const timerRef = useRef(null)

    const startGame = () => {
        setGameState('playing')
        setItems([])
        setScore(0)
        setTimeLeft(30)
        setTapped([])
        nextIdRef.current = 0
        spawnTimerRef.current = 0
        lastTimeRef.current = null
    }

    useEffect(() => {
        if (gameState !== 'playing') {
            cancelAnimationFrame(animFrameRef.current)
            clearInterval(timerRef.current)
            return
        }

        // Countdown timer
        timerRef.current = setInterval(() => {
            setTimeLeft(t => {
                if (t <= 1) {
                    clearInterval(timerRef.current)
                    setGameState('done')
                    return 0
                }
                return t - 1
            })
        }, 1000)

        // Game loop
        const tick = (timestamp) => {
            if (!lastTimeRef.current) lastTimeRef.current = timestamp
            const delta = (timestamp - lastTimeRef.current) / 16
            lastTimeRef.current = timestamp

            spawnTimerRef.current += delta
            const spawnInterval = 25
            let spawnNow = false
            if (spawnTimerRef.current >= spawnInterval) {
                spawnTimerRef.current = 0
                spawnNow = true
            }

            setItems(prev => {
                let next = prev
                    .map(item => ({ ...item, y: item.y + item.speed * delta }))
                    .filter(item => item.y < 105)

                if (spawnNow) {
                    next = [...next, generateItem(nextIdRef.current++)]
                }
                return next
            })

            animFrameRef.current = requestAnimationFrame(tick)
        }

        animFrameRef.current = requestAnimationFrame(tick)

        return () => {
            cancelAnimationFrame(animFrameRef.current)
            clearInterval(timerRef.current)
        }
    }, [gameState])

    const tapItem = (id) => {
        setItems(prev => prev.filter(i => i.id !== id))
        setScore(s => s + 1)
        setTapped(prev => [...prev, id])
        setTimeout(() => setTapped(prev => prev.filter(t => t !== id)), 300)
    }

    const handleDone = () => {
        const earned = Math.min(score * 2, 40)
        setCoins(coins + earned)
        setGameState('idle')
    }

    return (
        <div className={styles.wrapper}>
            {gameState === 'idle' && (
                <div className={styles.idleScreen}>
                    <div className={styles.gameIcon}>🎮</div>
                    <h2 className={styles.gameTitle}>Harvest Tap!</h2>
                    <p className={styles.gameDesc}>
                        Tap falling produce to harvest it and earn <strong>coins</strong>!<br />
                        You have <strong>30 seconds</strong>. Each tap = 2 coins (max 40 coins).
                    </p>
                    <div className={styles.previews}>
                        {ITEMS.map(e => <span key={e} className={styles.previewEmoji}>{e}</span>)}
                    </div>
                    <button className="btn btn-primary" onClick={startGame} id="btn-start-game">
                        🌾 Start Harvesting!
                    </button>
                </div>
            )}

            {gameState === 'playing' && (
                <div className={styles.gameArea} id="game-area">
                    <div className={styles.gameHud}>
                        <div className={styles.hudScore}>🌾 {score} harvested</div>
                        <div className={styles.hudTimer} style={{ color: timeLeft <= 10 ? '#f87171' : '#4ade80' }}>
                            ⏱ {timeLeft}s
                        </div>
                    </div>
                    <div className={styles.field}>
                        {items.map(item => (
                            <button
                                key={item.id}
                                className={`${styles.fallingItem} ${tapped.includes(item.id) ? styles.popped : ''}`}
                                style={{
                                    left: `${item.x}%`,
                                    top: `${item.y}%`,
                                    fontSize: `${item.size}px`,
                                }}
                                onClick={() => tapItem(item.id)}
                                id={`item-${item.id}`}
                            >
                                {item.emoji}
                            </button>
                        ))}
                        <div className={styles.ground} />
                    </div>
                </div>
            )}

            {gameState === 'done' && (
                <div className={styles.doneScreen}>
                    <div className={styles.trophyAnim}>🏆</div>
                    <h2 className={styles.doneTitle}>Harvest Complete!</h2>
                    <div className={styles.scoreDisplay}>
                        <span className={styles.scoreNum}>{score}</span>
                        <span className={styles.scoreLabel}>items harvested</span>
                    </div>
                    <div className={styles.coinsEarned}>
                        <span>🪙</span>
                        <span>+{Math.min(score * 2, 40)} coins earned!</span>
                    </div>
                    <div className={styles.doneActions}>
                        <button className="btn btn-primary" onClick={handleDone} id="btn-claim-coins">
                            Claim Coins →
                        </button>
                        <button className="btn btn-outline" onClick={startGame} id="btn-play-again">
                            Play Again
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}

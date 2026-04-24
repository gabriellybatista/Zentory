import { useState, useEffect, useMemo, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import './App.css';
import logoImg from '../../public/logo.png';
import zaresImg from '../../public/Zares.png';
import natuhairImg from '../../public/NatuHair.png';
import { Copyright } from '../components/copyright';

function App() {

    const [view, setView] = useState('login');
    const [selectedOp, setSelectedOp] = useState(null);
    const [pin, setPin] = useState('');
    const [unit, setUnit] = useState('');
    const [mode, setMode] = useState('box');
    const [skuInput, setSkuInput] = useState('');
    const [boxCount, setBoxCount] = useState('');
    const [scannedItems, setScannedItems] = useState([]);
    const [adminPass, setAdminPass] = useState('');
    const [adminView, setAdminView] = useState('menu');
    const [error, setError] = useState(null);
    const [scanSuccess, setScanSuccess] = useState(null);

    const [cameraOpen, setCameraOpen] = useState(false);
    const [cameraLoading, setCameraLoading] = useState(false);
    const [scannerError, setScannerError] = useState('');

    const html5QrCodeRef = useRef(null);
    const isScannerStartingRef = useRef(false);

    const REPORT_PASSWORD = 'N@tu.2O26';
    const THIRD_COUNTER_NAME = 'Phelipe Campos';
    const authorizedAdmins = ['Phelipe Campos', 'João Pedro', 'Gabrielly'];

    const operators = [
        { id: 1, name: 'Adeilson', pin: '1975' },
        { id: 2, name: 'Adriana', pin: '4321' },
        { id: 3, name: 'Estefane', pin: '2203' },
        { id: 4, name: 'Gabrielly', pin: '2205' },
        { id: 5, name: 'João Pedro', pin: '0599' },
        { id: 6, name: 'João Vitor', pin: '0000' },
        { id: 7, name: 'Leonardo', pin: '0000' },
        { id: 8, name: 'Mayara', pin: '2408' },
        { id: 9, name: 'Mariane', pin: '0000' },
        { id: 10, name: 'Phelipe Campos', pin: '0000' },
        { id: 11, name: 'Philipe Souza', pin: '0000' },
        { id: 12, name: 'Rodrigo', pin: '0000' },
        { id: 13, name: 'Santiago', pin: '0000' },
        { id: 14, name: 'Sthefani', pin: '2018' },
    ];

    const productCatalog = {
        '789101112': { name: 'Relógio Digital Sport', unitsPerBox: 12 },
        '123456789': { name: 'Perfume Intense 100ml', unitsPerBox: 24 },
        '456789123': { name: 'Tênis Casual Pro', unitsPerBox: 6 },
        '0001': { name: 'iPhone 15 Pro Max', unitsPerBox: 10 },
        '0002': { name: 'MacBook Air M3', unitsPerBox: 8 },
    };

    useEffect(() => {
        setPin('');
        setAdminPass('');
        setError(false);
    }, [view, selectedOp]);

    useEffect(() => {
        return () => {
            stopCameraScanner(true);
        };
    }, []);

    useEffect(() => {
        if (!cameraOpen) return;

        const startScannerAfterRender = async () => {
            try {
                const readerEl = document.getElementById('reader');

                if (!readerEl) {
                    throw new Error('Elemento reader não encontrado');
                }

                const scanner = new Html5Qrcode('reader');
                html5QrCodeRef.current = scanner;

                await scanner.start(
                    { facingMode: 'environment' },
                    {
                        fps: 10,
                        qrbox: { width: 250, height: 120 },
                        aspectRatio: 1.777778,
                    },
                    async (decodedText) => {
                        setSkuInput(decodedText);
                        setScannerError('');
                        await stopCameraScanner(true);
                    },
                    () => {}
                );
            } catch (err) {
                console.error(err);
                setScannerError('Não foi possível abrir a câmera. Verifique a permissão do navegador.');
                await stopCameraScanner(true);
            } finally {
                setCameraLoading(false);
                isScannerStartingRef.current = false;
            }
        };

        const timeout = setTimeout(() => {
            startScannerAfterRender();
        }, 300);

        return () => clearTimeout(timeout);
    }, [cameraOpen]);

    const handlePin = (num) => {
        if (pin.length < 4) setPin((p) => p + num);
    };

    const validate = () => {
        if (pin === selectedOp?.pin) {
            setView('unit');
        } else {
            setError(true);
            setPin('');
            setTimeout(() => setError(false), 2000);
        }
    };

    const getProductName = (sku) => productCatalog[sku]?.name || `Produto ${sku}`;
    const getUnitsPerBox = (sku) => productCatalog[sku]?.unitsPerBox || 0;

    const getQtyByMode = (sku) => {
        if (mode === 'box') {
            const unitsPerBox = getUnitsPerBox(sku);
            return Number(boxCount || 0) * unitsPerBox;
        }

        return 1;
    };

    const handleBoxCountKey = (value) => {
        if (value === 'clear') {
            setBoxCount('');
            return;
        }

        if (value === 'backspace') {
            setBoxCount((prev) => prev.slice(0, -1));
            return;
        }

        setBoxCount((prev) => {
            const current = prev || '';
            const nextValue = `${current}${value}`;

            if (nextValue.length > 6) return current;

            if (current === '0') {
                return String(value);
            }

            return nextValue;
        });
    };

    const getEntriesForSkuAndStock = (sku, stock) => {
        return scannedItems
            .filter((item) => item.sku === sku && item.stock === stock)
            .sort((a, b) => a.countPhase - b.countPhase);
    };

    const stopCameraScanner = async (silent = false) => {
        try {
            const scanner = html5QrCodeRef.current;

            if (scanner) {
                try {
                    await scanner.stop();
                } catch (_) {}

                try {
                    await scanner.clear();
                } catch (_) {}

                html5QrCodeRef.current = null;
            }
        } catch (err) {
            if (!silent) {
                setScannerError('Erro ao fechar a câmera.');
            }
        } finally {
            setCameraOpen(false);
            setCameraLoading(false);
            isScannerStartingRef.current = false;
        }
    };

    const startCameraScanner = async () => {
        if (cameraLoading || isScannerStartingRef.current) return;

        try {
            setScannerError('');
            setCameraLoading(true);
            isScannerStartingRef.current = true;

            if (html5QrCodeRef.current) {
                await stopCameraScanner(true);
            }

            setCameraOpen(true);
        } catch (err) {
            console.error(err);
            setScannerError('Erro ao iniciar câmera.');
            setCameraLoading(false);
            isScannerStartingRef.current = false;
        }
    };

    const handleBack = async () => {
        if (view === 'pin') {
            setPin('');
            setSelectedOp(null);
            setView('login');
            return;
        }

        if (view === 'unit') {
            setUnit('');
            setView('pin');
            return;
        }

        if (view === 'scanner') {
            await stopCameraScanner(true);
            setSkuInput('');
            setBoxCount('');
            setScannerError('');
            setView('unit');
            return;
        }

        if (view === 'adminLogin') {
            setAdminPass('');
            setView('unit');
            return;
        }

        if (view === 'adminArea') {
            if (adminView !== 'menu') {
                setAdminView('menu');
            } else {
                setAdminPass('');
                setView('unit');
            }
        }
    };

    const handleExportExcel = (rows, reportName = 'relatorio') => {
        if (!rows || rows.length === 0) {
            alert('Nenhum dado para exportar.');
            return;
        }

        const headers = [
            'DATA/HORA',
            'OPERADOR',
            'SKU',
            'NOME DO PRODUTO',
            'MODO',
            'QTD CAIXAS',
            'UNID. POR CAIXA',
            'QTD BIPADA',
            'CONTAGEM',
            'ESTOQUE',
        ];

        const csvRows = rows.map((item) => [
            `"${item.date} ${item.time}"`,
            `"${item.op}"`,
            `"${item.sku}"`,
            `"${item.name}"`,
            `"${item.mode === 'box' ? 'CAIXA FECHADA' : 'UNITÁRIO'}"`,
            `"${item.boxCount ?? 0}"`,
            `"${item.unitsPerBox ?? 1}"`,
            `"${item.qty}"`,
            `"${item.countPhase}ª CONT."`,
            `"${item.stock}"`,
        ].join(';'));

        const csvContent = '\uFEFF' + [headers.join(';'), ...csvRows].join('\n');

        const blob = new Blob([csvContent], {
            type: 'text/csv;charset=utf-8;',
        });

        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute('download', `${reportName}_${new Date().getTime()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
    };

    const addBip = () => {
        const cleanSku = skuInput.trim();

        if (!cleanSku) {
            alert('Digite ou bipar um SKU.');
            return;
        }

        if (!selectedOp) {
            alert('Selecione um operador.');
            return;
        }

        if (!unit) {
            alert('Selecione um estoque.');
            return;
        }

        if (mode === 'box') {
            if (!boxCount || Number(boxCount) <= 0) {
                alert('Informe a quantidade de caixas.');
                return;
            }

            const unitsPerBox = getUnitsPerBox(cleanSku);

            if (!unitsPerBox || unitsPerBox <= 0) {
                alert('Esse SKU não possui múltiplo de caixa configurado na integração.');
                return;
            }
        }

        const previousCounts = getEntriesForSkuAndStock(cleanSku, unit);
        const currentPhase = previousCounts.length + 1;

        if (currentPhase > 3) {
            alert('Esse SKU já possui 3 contagens.');
            return;
        }

        if (currentPhase === 2) {
            const firstCount = previousCounts.find((item) => item.countPhase === 1);

            if (firstCount && firstCount.op === selectedOp.name) {
                alert('ERRO: A segunda contagem deve ser feita por um operador diferente!');
                return;
            }
        }

        if (currentPhase === 3) {
            const firstCount = previousCounts.find((item) => item.countPhase === 1);
            const secondCount = previousCounts.find((item) => item.countPhase === 2);

            if (!firstCount || !secondCount) {
                alert('A terceira contagem exige a primeira e a segunda contagem.');
                return;
            }

            if (firstCount.qty === secondCount.qty) {
                alert('Esse produto não precisa de 3ª contagem.');
                return;
            }

            if (selectedOp.name !== THIRD_COUNTER_NAME) {
                alert('ACESSO NEGADO: Apenas Phelipe Campos pode realizar a terceira contagem.');
                return;
            }

            if (
                selectedOp.name === firstCount.op ||
                selectedOp.name === secondCount.op
            ) {
                alert('A terceira contagem deve ser feita por um operador diferente das anteriores.');
                return;
            }
        }

        const now = new Date();
        const unitsPerBox = mode === 'box' ? getUnitsPerBox(cleanSku) : 1;
        const totalQty = getQtyByMode(cleanSku);

        const newItem = {
            id: Date.now() + Math.random(),
            date: now.toLocaleDateString('pt-BR'),
            time: now.toLocaleTimeString('pt-BR', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
            }),
            dateTime: now.toLocaleString('pt-BR'),
            op: selectedOp.name,
            sku: cleanSku,
            name: getProductName(cleanSku),
            qty: totalQty,
            boxCount: mode === 'box' ? Number(boxCount) : 0,
            unitsPerBox,
            mode,
            countPhase: currentPhase,
            stock: unit,
        };

        setScannedItems((prev) => [newItem, ...prev]);
        setSkuInput('');
        setBoxCount('');

        setScanSuccess({
            id: newItem.id,
            sku: newItem.sku,
            qty: newItem.qty,
        });

        setTimeout(() => {
            setScanSuccess(null);
        }, 1800);
    };

    const getDivergentItems = useMemo(() => {
        const grouped = {};

        scannedItems.forEach((item) => {
            const key = `${item.stock}__${item.sku}`;
            if (!grouped[key]) grouped[key] = [];
            grouped[key].push(item);
        });

        return Object.values(grouped)
            .map((items) => {
                const count1 = items.find((i) => i.countPhase === 1);
                const count2 = items.find((i) => i.countPhase === 2);
                const count3 = items.find((i) => i.countPhase === 3);

                if (!count1 || !count2) return null;
                if (count1.qty === count2.qty) return null;
                if (count3) return null;

                return {
                    id: `${count2.id}-pending-third`,
                    date: count2.date,
                    time: count2.time,
                    op: count2.op,
                    sku: count2.sku,
                    name: count2.name,
                    qty: count2.qty,
                    boxCount: count2.boxCount ?? 0,
                    unitsPerBox: count2.unitsPerBox ?? 1,
                    mode: count2.mode ?? 'unit',
                    countPhase: 3,
                    stock: count2.stock,
                };
            })
            .filter(Boolean)
            .sort((a, b) => a.sku.localeCompare(b.sku));
    }, [scannedItems]);

    const getReportRows = () => {
        if (adminView === 'ZARES') {
            return scannedItems.filter((item) => item.stock === 'ZARES - EVERONA');
        }

        if (adminView === 'OFICIAL') {
            return scannedItems.filter((item) => item.stock === 'OFICIAL - VERONA');
        }

        return [];
    };

    return (
        <div className="max-w-[400px] mx-auto min-h-screen p-6 flex flex-col animate-ui bg-black text-white">
            <div className="flex flex-col items-center mb-8 mt-4">
                <img
                    src={logoImg}
                    alt="Zentory"
                    className="w-44 h-auto mb-4 drop-shadow-[0_0_8px_rgba(0,183,255,0.3)]"
                />
                <div className="h-[1px] w-14 bg-cyan-500 shadow-[0_0_12px_rgba(6,182,212,0.8)]"></div>
            </div>

            {scanSuccess && (
                <div className="scan-success-banner">
                    <span className="scan-success-title">Item registrado com sucesso</span>
                    <span className="scan-success-info">
                        {scanSuccess.sku} • Qtd {scanSuccess.qty}
                    </span>
                </div>
            )}

            {view === 'login' && (
                <div className="space-y-3">
                    <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest ml-1">
                        Selecione o Operador
                    </p>

                    <div className="premium-card divide-y divide-[#1f1f23] overflow-hidden">
                        {operators.map((op) => (
                            <div
                                key={op.id}
                                onClick={() => {
                                    setSelectedOp(op);
                                    setView('pin');
                                }}
                                className="operator-item group transition-all duration-300 hover:bg-cyan-600/10 hover:pl-6 cursor-pointer"
                            >
                                <span className="text-sm font-medium group-hover:text-cyan-400 transition-colors">
                                    {op.name}
                                </span>
                                <svg
                                    width="14"
                                    height="14"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2.5"
                                    className="text-zinc-700 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all"
                                >
                                    <path d="m9 18 6-6-6-6" />
                                </svg>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {view === 'pin' && (
                <div className="space-y-8 text-center animate-ui">
                    <div>
                        <h2 className="text-sm font-bold text-zinc-400 mb-4 uppercase tracking-tighter">
                            {selectedOp?.name}
                        </h2>

                        <div className="flex justify-center gap-4 mb-2">
                            {[0, 1, 2, 3].map((i) => (
                                <div
                                    key={i}
                                    className={`pin-dot ${pin.length > i ? 'active' : ''}`}
                                ></div>
                            ))}
                        </div>

                        {error && (
                            <p className="text-[10px] text-red-500 font-bold">SENHA INVÁLIDA</p>
                        )}
                    </div>

                    <div className="numpad-grid px-4">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                            <button
                                key={n}
                                onClick={() => handlePin(n)}
                                className="numpad-key hover:border-cyan-500/40 hover:text-cyan-400 hover:bg-cyan-600/10 transition-all duration-300"
                            >
                                {n}
                            </button>
                        ))}
                        <button
                            onClick={() => setPin('')}
                            className="numpad-key text-[10px] text-zinc-500 hover:border-zinc-600 hover:text-white hover:bg-zinc-800/80 transition-all duration-300"
                        >
                            LIMPAR
                        </button>
                        <button
                            onClick={() => handlePin(0)}
                            className="numpad-key hover:border-cyan-500/40 hover:text-cyan-400 hover:bg-cyan-600/10 transition-all duration-300"
                        >
                            0
                        </button>
                        <button
                            onClick={validate}
                            className="numpad-key bg-cyan-600/10 text-cyan-500 border-cyan-900/50 hover:bg-cyan-500 hover:text-black hover:border-cyan-300 transition-all duration-300"
                        >
                            OK
                        </button>
                    </div>
                </div>
            )}

            {view === 'unit' && (
                <div className="space-y-4">
                    <div
                        onClick={() => {
                            setUnit('ZARES - EVERONA');
                            setView('scanner');
                        }}
                        className="premium-card p-4 flex items-center gap-6 cursor-pointer border-l-4 border-l-gray-500 hover:bg-zinc-800 hover:border-l-cyan-500 hover:scale-[1.01] transition-all duration-300"
                    >
                        <img src={zaresImg} alt="Zares" className="w-12 h-12 object-contain" />
                        <span className="font-black text-xl">ZARES</span>
                    </div>

                    <div
                        onClick={() => {
                            setUnit('OFICIAL - VERONA');
                            setView('scanner');
                        }}
                        className="premium-card p-4 flex items-center gap-6 cursor-pointer border-l-4 border-l-pink-500 hover:bg-zinc-800 hover:border-l-pink-400 hover:scale-[1.01] transition-all duration-300"
                    >
                        <img src={natuhairImg} alt="Oficial" className="w-12 h-12 object-contain" />
                        <span className="font-black text-xl">OFICIAL</span>
                    </div>

                    <button
                        onClick={() => setView('adminLogin')}
                        className="w-full mt-10 text-[9px] font-bold text-zinc-600 border border-zinc-800 py-3 rounded-lg uppercase hover:border-orange-500/40 hover:text-orange-500 hover:bg-orange-500/5 transition-all duration-300"
                    >
                        🛡️ Relatórios Restritos
                    </button>
                </div>
            )}

            {view === 'scanner' && (
                <div className="space-y-6 animate-ui">
                    <div className="premium-card p-4 flex justify-between items-center bg-[#09090b]">
                        <div>
                            <p className="text-[9px] font-bold text-cyan-600 uppercase">Estoque Ativo:</p>
                            <h3 className="text-sm font-bold">{unit}</h3>
                        </div>
                    </div>

                    <div className="mode-toggle p-1 bg-zinc-900/50 rounded-xl flex gap-1">
                        <div
                            onClick={() => setMode('box')}
                            className={`flex-1 py-3 rounded-lg text-center text-[10px] font-black cursor-pointer transition-all duration-300 ${
                                mode === 'box'
                                    ? 'bg-gradient-to-r from-[#00b7ff] to-[#0055ff] shadow-lg'
                                    : 'text-zinc-500 hover:bg-cyan-600/10 hover:text-cyan-400'
                            }`}
                        >
                            CAIXA FECHADA
                        </div>
                        <div
                            onClick={() => {
                                setMode('unit');
                                setBoxCount('');
                            }}
                            className={`flex-1 py-3 rounded-lg text-center text-[10px] font-black cursor-pointer transition-all duration-300 ${
                                mode === 'unit'
                                    ? 'bg-gradient-to-r from-[#00b7ff] to-[#0055ff] shadow-lg'
                                    : 'text-zinc-500 hover:bg-cyan-600/10 hover:text-cyan-400'
                            }`}
                        >
                            UNITÁRIO
                        </div>
                    </div>

                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={cameraOpen ? () => stopCameraScanner(false) : startCameraScanner}
                            className="bg-zinc-800 px-4 rounded-xl flex items-center justify-center hover:bg-cyan-600/20 hover:text-cyan-300 text-cyan-400 transition-all duration-300"
                        >
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                                <circle cx="12" cy="13" r="4" />
                            </svg>
                        </button>

                        <input
                            type="text"
                            placeholder="Aguardando bip..."
                            className="input-bip flex-1"
                            autoFocus
                            value={skuInput}
                            onChange={(e) => setSkuInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && addBip()}
                        />
                    </div>

                    {cameraLoading && (
                        <div className="premium-card p-4">
                            <p className="text-[11px] text-cyan-400 font-bold text-center">
                                Abrindo câmera...
                            </p>
                        </div>
                    )}

                    {scannerError && (
                        <div className="premium-card p-4 border border-red-500/30 bg-red-500/5">
                            <p className="text-[11px] text-red-300 text-center font-semibold">
                                {scannerError}
                            </p>
                        </div>
                    )}

                    {cameraOpen && (
                        <div className="premium-card p-3 space-y-3 animate-ui">
                            <div id="reader" className="camera-reader-box"></div>

                            <button
                                type="button"
                                onClick={() => stopCameraScanner(false)}
                                className="report-action-btn report-action-btn-small"
                            >
                                Fechar Câmera
                            </button>
                        </div>
                    )}

                    {mode === 'box' && (
                        <div className="premium-card p-4 space-y-4 animate-ui">
                            <p className="text-[10px] font-black text-cyan-500 uppercase tracking-widest">
                                Quantidade de caixas
                            </p>

                            <input
                                type="text"
                                inputMode="numeric"
                                placeholder="Digite a quantidade de caixas"
                                className="input-bip text-center"
                                value={boxCount}
                                readOnly
                            />

                            <div className="box-numpad-grid">
                                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                                    <button
                                        key={n}
                                        type="button"
                                        onClick={() => handleBoxCountKey(String(n))}
                                        className="box-numpad-key"
                                    >
                                        {n}
                                    </button>
                                ))}

                                <button
                                    type="button"
                                    onClick={() => handleBoxCountKey('clear')}
                                    className="box-numpad-key box-numpad-key-muted"
                                >
                                    LIMPAR
                                </button>

                                <button
                                    type="button"
                                    onClick={() => handleBoxCountKey('0')}
                                    className="box-numpad-key"
                                >
                                    0
                                </button>

                                <button
                                    type="button"
                                    onClick={() => handleBoxCountKey('backspace')}
                                    className="box-numpad-key box-numpad-key-muted"
                                >
                                    ←
                                </button>
                            </div>
                        </div>
                    )}

                    <button
                        onClick={addBip}
                        className="w-full bg-gradient-to-r from-[#00b7ff] to-[#0077ff] py-4 rounded-xl font-black text-xs uppercase tracking-widest shadow-[0_0_20px_rgba(0,183,255,0.2)] hover:brightness-110 hover:scale-[1.01] transition-all duration-300"
                    >
                        Registrar Item
                    </button>
                </div>
            )}

            {view === 'adminLogin' && (
                <div className="space-y-6 animate-ui">
                    <div className="text-center">
                        <h2 className="text-lg font-black text-orange-500 tracking-widest uppercase">
                            Acesso Restrito
                        </h2>
                        <p className="text-[10px] text-zinc-500 mt-2 uppercase tracking-widest">
                            Relatórios Gerenciais
                        </p>
                    </div>

                    <div className="premium-card p-5 hover:border-orange-500/20 transition-all duration-300">
                        <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest mb-3">
                            Operador autenticado
                        </p>
                        <p className="text-sm font-bold text-white">{selectedOp?.name}</p>
                    </div>

                    <input
                        type="password"
                        placeholder="Senha do relatório"
                        className="input-bip w-full text-center"
                        value={adminPass}
                        onChange={(e) => setAdminPass(e.target.value)}
                    />

                    <button
                        onClick={() => {
                            if (
                                authorizedAdmins.includes(selectedOp?.name) &&
                                adminPass === REPORT_PASSWORD
                            ) {
                                setAdminView('menu');
                                setView('adminArea');
                            } else {
                                alert('Acesso negado.');
                            }
                        }}
                        className="w-full bg-orange-600 py-4 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-orange-500 hover:scale-[1.01] transition-all duration-300"
                    >
                        Entrar
                    </button>
                </div>
            )}

            {view === 'adminArea' && (
                <div className="space-y-4 animate-ui">
                    {adminView === 'menu' ? (
                        <>
                            <button
                                onClick={() => setAdminView('ZARES')}
                                className="premium-card p-6 w-full border-l-4 border-l-gray-500 font-bold uppercase hover:bg-zinc-800 hover:border-l-cyan-500 hover:text-cyan-400 transition-all duration-300 text-left"
                            >
                                Zares
                            </button>

                            <button
                                onClick={() => setAdminView('OFICIAL')}
                                className="premium-card p-6 w-full border-l-4 border-l-pink-500 font-bold uppercase hover:bg-zinc-800 hover:border-l-pink-400 hover:text-pink-300 transition-all duration-300 text-left"
                            >
                                Oficial
                            </button>

                            <button
                                onClick={() => setAdminView('3rd')}
                                className="premium-card p-6 w-full border-l-4 border-l-orange-500 text-orange-500 font-bold uppercase hover:bg-zinc-800 hover:border-l-orange-400 hover:text-orange-300 transition-all duration-300 text-left"
                            >
                                3ª Contagem
                            </button>
                        </>
                    ) : (
                        <div className="animate-ui">
                            {adminView === '3rd' ? (
                                <div className="premium-card overflow-hidden third-count-wrap">
                                    <div className="p-4 border-b border-red-500/20 bg-[#09090b]">
                                        <p className="third-count-title">
                                            Produtos para 3ª contagem
                                        </p>
                                    </div>

                                    <div className="max-h-[420px] overflow-auto">
                                        <table className="w-full text-[9px] text-left third-count-table">
                                            <thead className="bg-zinc-900 sticky top-0">
                                                <tr className="text-red-300">
                                                    <th className="p-2 border-b border-red-500/20">DATA/HORA</th>
                                                    <th className="p-2 border-b border-red-500/20">OPERADOR</th>
                                                    <th className="p-2 border-b border-red-500/20">SKU</th>
                                                    <th className="p-2 border-b border-red-500/20">NOME DO PRODUTO</th>
                                                    <th className="p-2 border-b border-red-500/20">QTD BIPADA</th>
                                                    <th className="p-2 border-b border-red-500/20">CONTAGEM</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {getDivergentItems.length === 0 ? (
                                                    <tr>
                                                        <td colSpan="6" className="p-4 text-center text-red-300/70">
                                                            Nenhum produto pendente
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    getDivergentItems.map((item, index) => (
                                                        <tr
                                                            key={`${item.stock}-${item.sku}-${index}`}
                                                            className="third-count-row"
                                                        >
                                                            <td className="p-2 text-red-100">
                                                                {item.date} {item.time}
                                                            </td>
                                                            <td className="p-2 font-bold text-red-200">
                                                                {item.op}
                                                            </td>
                                                            <td className="p-2 font-black text-red-400 neon-red-text">
                                                                {item.sku}
                                                            </td>
                                                            <td className="p-2 text-red-100">
                                                                {item.name}
                                                            </td>
                                                            <td className="p-2 font-black text-red-300">
                                                                {item.qty}
                                                            </td>
                                                            <td className="p-2">
                                                                <span className="third-count-badge">
                                                                    {item.countPhase}ª CONT.
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>
                                    </div>

                                    <div className="p-4 border-t border-red-500/15 bg-[#09090b]">
                                        <button
                                            onClick={() => handleExportExcel(getDivergentItems, 'relatorio_3a_contagem')}
                                            className="report-action-btn report-action-btn-danger"
                                        >
                                            Exportar Excel
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="premium-card overflow-hidden">
                                    <div className="p-4 border-b border-zinc-800 bg-[#09090b] space-y-3">
                                        <p className="text-[10px] font-black text-cyan-500 uppercase tracking-widest">
                                            Relatório {adminView}
                                        </p>

                                        <button
                                            onClick={() => handleExportExcel(getReportRows(), `relatorio_${adminView.toLowerCase()}`)}
                                            className="report-action-btn report-action-btn-small"
                                        >
                                            Exportar Excel
                                        </button>
                                    </div>

                                    <div className="max-h-[420px] overflow-auto">
                                        <table className="w-full text-[9px] text-left">
                                            <thead className="bg-zinc-900 sticky top-0">
                                                <tr className="text-zinc-500">
                                                    <th className="p-2 border-b border-zinc-800">DATA/HORA</th>
                                                    <th className="p-2 border-b border-zinc-800">OPERADOR</th>
                                                    <th className="p-2 border-b border-zinc-800">SKU</th>
                                                    <th className="p-2 border-b border-zinc-800">NOME DO PRODUTO</th>
                                                    <th className="p-2 border-b border-zinc-800">QTD BIPADA</th>
                                                    <th className="p-2 border-b border-zinc-800">CONTAGEM</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-zinc-900">
                                                {getReportRows().length === 0 ? (
                                                    <tr>
                                                        <td colSpan="6" className="p-4 text-center text-zinc-500">
                                                            Nenhum item encontrado
                                                        </td>
                                                    </tr>
                                                ) : (
                                                    getReportRows().map((item) => (
                                                        <tr
                                                            key={item.id}
                                                            className="hover:bg-zinc-900/70 transition-colors duration-300"
                                                        >
                                                            <td className="p-2 text-zinc-300">
                                                                {item.date} {item.time}
                                                            </td>
                                                            <td className="p-2 font-bold text-white">
                                                                {item.op}
                                                            </td>
                                                            <td className="p-2 font-black text-cyan-400">
                                                                {item.sku}
                                                            </td>
                                                            <td className="p-2 text-white">
                                                                {item.name}
                                                            </td>
                                                            <td className="p-2 font-black text-cyan-400">
                                                                {item.qty}
                                                            </td>
                                                            <td className="p-2">
                                                                <span
                                                                    className={`px-2 py-1 rounded text-[8px] font-black ${
                                                                        item.countPhase === 3
                                                                            ? 'bg-orange-500 text-black'
                                                                            : item.countPhase === 2
                                                                                ? 'bg-pink-500/20 text-pink-300'
                                                                                : 'bg-zinc-800 text-white'
                                                                    }`}
                                                                >
                                                                    {item.countPhase}ª CONT.
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ))
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}

            {view !== 'login' && (
                <div className="mt-6">
                    <button onClick={handleBack} className="back-btn">
                        ← Voltar
                    </button>
                </div>
            )}

            <Copyright/>
        </div>
    );
}

export default App;
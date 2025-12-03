document.addEventListener('DOMContentLoaded', () => {
    // 1. Inicializa Ícones
    lucide.createIcons();

    // 2. Ano Atual no Footer
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // 3. Menu Mobile
    const mobileBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileLinks = document.querySelectorAll('.mobile-link');

    function toggleMenu() {
        const isActive = mobileMenu.classList.contains('mobile-menu-active');
        if (isActive) {
            mobileMenu.classList.remove('mobile-menu-active');
            mobileMenu.classList.add('mobile-menu-enter');
        } else {
            mobileMenu.classList.remove('mobile-menu-enter');
            mobileMenu.classList.add('mobile-menu-active');
        }
    }

    if (mobileBtn && mobileMenu) {
        mobileBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleMenu();
        });
        
        mobileLinks.forEach(link => {
            link.addEventListener('click', toggleMenu);
        });

        document.addEventListener('click', (e) => {
            if (mobileMenu.classList.contains('mobile-menu-active') && 
                !mobileMenu.contains(e.target) && 
                !mobileBtn.contains(e.target)) {
                toggleMenu();
            }
        });
    }

    // 4. Header Scroll Effect
    const header = document.querySelector('header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('shadow-lg');
            header.style.background = 'rgba(2, 6, 23, 0.95)';
        } else {
            header.classList.remove('shadow-lg');
            header.style.background = 'rgba(2, 6, 23, 0.85)';
        }
    });

    // 5. Swiper Hero (Configuração CORRIGIDA)
    const swiperEl = document.querySelector('.hero-swiper');
    if (swiperEl) {
        new Swiper('.hero-swiper', {
            loop: true,
            effect: 'fade',
            fadeEffect: { 
                crossFade: true // <-- Impede sobreposição de imagens
            },
            speed: 1200,
            autoplay: {
                delay: 6000,
                disableOnInteraction: false,
            },
            pagination: {
                el: '.swiper-pagination',
                clickable: true,
            },
        });
    }

    // 6. Intersection Observer (Fade Up)
    const observerOptions = {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px"
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));

    // 7. Tabs
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => {
                b.classList.remove('active', 'text-white');
                b.classList.add('text-slate-400', 'border-slate-700');
            });
            tabContents.forEach(c => c.classList.add('hidden'));

            btn.classList.remove('text-slate-400', 'border-slate-700');
            btn.classList.add('active', 'text-white');
            
            const target = btn.dataset.target;
            const targetContent = document.getElementById(`tab-${target}`);
            if (targetContent) targetContent.classList.remove('hidden');
        });
    });

    // 8. Verificação de CEP
    const cepForm = document.getElementById('cep-form');
    
    if (cepForm) {
        const cepInput = document.getElementById('cep-input');
        const cepBtn = document.getElementById('cep-btn');
        const btnText = cepBtn.querySelector('.btn-text');
        const spinner = cepBtn.querySelector('.spinner');
        const errorMsg = document.getElementById('cep-error');
        const resultDiv = document.getElementById('cep-result');

        cepInput.addEventListener('input', (e) => {
            let val = e.target.value.replace(/\D/g, '');
            if (val.length > 5) val = val.replace(/^(\d{5})(\d)/, '$1-$2');
            e.target.value = val;
            errorMsg.classList.add('hidden');
            cepInput.classList.remove('border-red-500');
        });

        cepForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const cep = cepInput.value.replace(/\D/g, '');

            if (cep.length !== 8) {
                errorMsg.textContent = "Por favor, digite um CEP válido.";
                errorMsg.classList.remove('hidden');
                cepInput.classList.add('border-red-500');
                return;
            }

            cepBtn.disabled = true;
            btnText.classList.add('hidden');
            spinner.classList.remove('hidden');
            resultDiv.classList.add('hidden');

            try {
                // Simulação de delay
                await new Promise(r => setTimeout(r, 1000));
                
                const req = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
                const data = await req.json();

                if (data.erro) {
                    throw new Error("CEP não encontrado.");
                }

                if (data.uf === 'SP') {
                    resultDiv.innerHTML = `
                        <div class="bg-green-500/10 border border-green-500/20 p-6 rounded-2xl flex items-start gap-4 animate-fade-in">
                            <div class="bg-green-500 text-white p-2 rounded-full shrink-0">
                                <i data-lucide="check" class="w-6 h-6"></i>
                            </div>
                            <div>
                                <h4 class="text-green-400 font-bold text-lg">Cobertura Disponível!</h4>
                                <p class="text-slate-300 text-sm mt-1 mb-4">
                                    Sua rua (<strong>${data.logradouro}</strong>) já conta com nossa fibra óptica.
                                </p>
                                <a href="https://wa.me/5500999998888?text=Vi%20que%20tem%20cobertura%20no%20CEP%20${cep}" target="_blank" class="text-white font-bold underline hover:text-green-400">
                                    Solicitar Instalação Agora ->
                                </a>
                            </div>
                        </div>
                    `;
                } else {
                    resultDiv.innerHTML = `
                        <div class="bg-red-500/10 border border-red-500/20 p-6 rounded-2xl flex items-start gap-4 animate-fade-in">
                            <div class="bg-red-500 text-white p-2 rounded-full shrink-0">
                                <i data-lucide="map-pin-off" class="w-6 h-6"></i>
                            </div>
                            <div>
                                <h4 class="text-red-400 font-bold text-lg">Indisponível na região</h4>
                                <p class="text-slate-300 text-sm mt-1">
                                    No momento, não atendemos <strong>${data.localidade}/${data.uf}</strong>.
                                </p>
                            </div>
                        </div>
                    `;
                }
                
                resultDiv.classList.remove('hidden');
                lucide.createIcons();

            } catch (err) {
                errorMsg.textContent = "Erro ao consultar CEP. Tente novamente.";
                errorMsg.classList.remove('hidden');
            } finally {
                cepBtn.disabled = false;
                btnText.classList.remove('hidden');
                spinner.classList.add('hidden');
            }
        });
    }
});
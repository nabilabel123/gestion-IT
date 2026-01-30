// Attendre que le DOM soit chargé
document.addEventListener('DOMContentLoaded', function() {
    
    // 1. Gestion du compteur
    let count = 0;
    const countElement = document.getElementById('count');
    const incrementBtn = document.getElementById('increment');
    const decrementBtn = document.getElementById('decrement');
    const resetBtn = document.getElementById('reset');
    
    function updateCount() {
        countElement.textContent = count;
        countElement.style.color = count > 0 ? '#2ecc71' : 
                                  count < 0 ? '#e74c3c' : '#2c3e50';
    }
    
    incrementBtn.addEventListener('click', () => {
        count++;
        updateCount();
    });
    
    decrementBtn.addEventListener('click', () => {
        count--;
        updateCount();
    });
    
    resetBtn.addEventListener('click', () => {
        count = 0;
        updateCount();
    });
    
    // 2. Gestion du formulaire de contact
    const contactForm = document.getElementById('contact-form');
    const messageSuccess = document.getElementById('message-success');
    
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Récupération des valeurs
        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const message = document.getElementById('message').value;
        
        // Simulation d'envoi
        console.log('Message envoyé:', { name, email, message });
        
        // Afficher le message de succès
        messageSuccess.classList.remove('hidden');
        
        // Réinitialiser le formulaire
        contactForm.reset();
        
        // Cacher le message après 5 secondes
        setTimeout(() => {
            messageSuccess.classList.add('hidden');
        }, 5000);
    });
    
    // 3. Animation du bouton CTA
    const ctaButton = document.getElementById('cta-button');
    
    ctaButton.addEventListener('click', function() {
        this.textContent = 'Bravo !';
        this.style.backgroundColor = '#2ecc71';
        
        setTimeout(() => {
            this.textContent = 'Cliquez-moi !';
            this.style.backgroundColor = '#3498db';
        }, 2000);
    });
    
    // 4. Smooth scroll pour la navigation
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                window.scrollTo({
                    top: targetElement.offsetTop - 80,
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // 5. Animation au défilement
    const observerOptions = {
        threshold: 0.1
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animated');
            }
        });
    }, observerOptions);
    
    // Observer les sections
    document.querySelectorAll('section').forEach(section => {
        observer.observe(section);
    });
    
    // 6. Changer le style du header au scroll
    window.addEventListener('scroll', function() {
        const header = document.querySelector('header');
        if (window.scrollY > 100) {
            header.style.boxShadow = '0 2px 10px rgba(0,0,0,0.1)';
        } else {
            header.style.boxShadow = 'none';
        }
    });
});
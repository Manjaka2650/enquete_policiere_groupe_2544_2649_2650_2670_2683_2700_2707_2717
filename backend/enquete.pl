% =============================================================================
% BASE DE CONNAISSANCES PROLOG DYNAMIQUE - ENQUÊTE POLICIÈRE
% =============================================================================

% DÉCLARATION DES PRÉDICATS DYNAMIQUES
% Ces prédicats peuvent être modifiés à l'exécution avec assert/retract
:- dynamic(suspect/1).
:- dynamic(crime_type/1).
:- dynamic(has_motive/2).
:- dynamic(was_near_crime_scene/2).
:- dynamic(has_fingerprint_on_weapon/2).
:- dynamic(eyewitness_identification/2).
:- dynamic(has_bank_transaction/2).
:- dynamic(owns_fake_identity/2).

% =============================================================================
% RÈGLES DE CULPABILITÉ (STATIQUES - LOGIQUE MÉTIER)
% =============================================================================

% Règle pour l'assassinat : mobile + proximité + (empreintes OU témoin)
is_guilty(Suspect, assassinat) :-
    has_motive(Suspect, assassinat),
    was_near_crime_scene(Suspect, assassinat),
    (   has_fingerprint_on_weapon(Suspect, assassinat)
    ;   eyewitness_identification(Suspect, assassinat)
    ).

% Règle pour le vol : mobile + proximité + empreintes (TOUTES requises)
is_guilty(Suspect, vol) :-
    has_motive(Suspect, vol),
    was_near_crime_scene(Suspect, vol),
    has_fingerprint_on_weapon(Suspect, vol).

% Règle pour l'escroquerie : transaction bancaire OU fausse identité
is_guilty(Suspect, escroquerie) :-
    has_bank_transaction(Suspect, escroquerie);
    owns_fake_identity(Suspect, escroquerie).

% =============================================================================
% PRÉDICATS DE GESTION DYNAMIQUE DES DONNÉES
% =============================================================================

% Ajouter un nouveau suspect
add_suspect(SuspectName) :-
    atom(SuspectName),
    (   suspect(SuspectName) ->
        true  % Suspect déjà existant
    ;   assertz(suspect(SuspectName))
    ).

% Supprimer un suspect et tous ses indices
remove_suspect(SuspectName) :-
    retractall(suspect(SuspectName)),
    retractall(has_motive(SuspectName, _)),
    retractall(was_near_crime_scene(SuspectName, _)),
    retractall(has_fingerprint_on_weapon(SuspectName, _)),
    retractall(eyewitness_identification(SuspectName, _)),
    retractall(has_bank_transaction(SuspectName, _)),
    retractall(owns_fake_identity(SuspectName, _)).

% Ajouter un nouveau type de crime
add_crime_type(CrimeType) :-
    atom(CrimeType),
    (   crime_type(CrimeType) ->
        true  % Type déjà existant
    ;   assertz(crime_type(CrimeType))
    ).

% Supprimer un type de crime et tous les indices associés
remove_crime_type(CrimeType) :-
    retractall(crime_type(CrimeType)),
    retractall(has_motive(_, CrimeType)),
    retractall(was_near_crime_scene(_, CrimeType)),
    retractall(has_fingerprint_on_weapon(_, CrimeType)),
    retractall(eyewitness_identification(_, CrimeType)),
    retractall(has_bank_transaction(_, CrimeType)),
    retractall(owns_fake_identity(_, CrimeType)).

% =============================================================================
% GESTION DYNAMIQUE DES INDICES
% =============================================================================

% Ajouter un indice de type "mobile"
add_motive(Suspect, Crime) :-
    atom(Suspect), atom(Crime),
    suspect(Suspect), crime_type(Crime),
    (   has_motive(Suspect, Crime) ->
        true  % Déjà existant
    ;   assertz(has_motive(Suspect, Crime))
    ).

% Ajouter un indice "présence sur les lieux"
add_scene_presence(Suspect, Crime) :-
    atom(Suspect), atom(Crime),
    suspect(Suspect), crime_type(Crime),
    (   was_near_crime_scene(Suspect, Crime) ->
        true
    ;   assertz(was_near_crime_scene(Suspect, Crime))
    ).

% Ajouter un indice "empreintes sur l'arme"
add_fingerprint(Suspect, Crime) :-
    atom(Suspect), atom(Crime),
    suspect(Suspect), crime_type(Crime),
    (   has_fingerprint_on_weapon(Suspect, Crime) ->
        true
    ;   assertz(has_fingerprint_on_weapon(Suspect, Crime))
    ).

% Ajouter un indice "identification par témoin"
add_eyewitness(Suspect, Crime) :-
    atom(Suspect), atom(Crime),
    suspect(Suspect), crime_type(Crime),
    (   eyewitness_identification(Suspect, Crime) ->
        true
    ;   assertz(eyewitness_identification(Suspect, Crime))
    ).

% Ajouter un indice "transaction bancaire suspecte"
add_bank_transaction(Suspect, Crime) :-
    atom(Suspect), atom(Crime),
    suspect(Suspect), crime_type(Crime),
    (   has_bank_transaction(Suspect, Crime) ->
        true
    ;   assertz(has_bank_transaction(Suspect, Crime))
    ).

% Ajouter un indice "fausse identité"
add_fake_identity(Suspect, Crime) :-
    atom(Suspect), atom(Crime),
    suspect(Suspect), crime_type(Crime),
    (   owns_fake_identity(Suspect, Crime) ->
        true
    ;   assertz(owns_fake_identity(Suspect, Crime))
    ).

% =============================================================================
% SUPPRESSION D'INDICES SPÉCIFIQUES
% =============================================================================

remove_motive(Suspect, Crime) :-
    retract(has_motive(Suspect, Crime)).

remove_scene_presence(Suspect, Crime) :-
    retract(was_near_crime_scene(Suspect, Crime)).

remove_fingerprint(Suspect, Crime) :-
    retract(has_fingerprint_on_weapon(Suspect, Crime)).

remove_eyewitness(Suspect, Crime) :-
    retract(eyewitness_identification(Suspect, Crime)).

remove_bank_transaction(Suspect, Crime) :-
    retract(has_bank_transaction(Suspect, Crime)).

remove_fake_identity(Suspect, Crime) :-
    retract(owns_fake_identity(Suspect, Crime)).

% =============================================================================
% PRÉDICATS D'UTILITÉ (COMPATIBILITÉ AVEC L'EXISTANT)
% =============================================================================

% Récupère tous les suspects disponibles
get_all_suspects(Suspects) :-
    findall(S, suspect(S), Suspects).

% Récupère tous les types de crimes
get_all_crimes(Crimes) :-
    findall(C, crime_type(C), Crimes).

% Récupère tous les indices pour un suspect donné et un crime donné
get_evidence(Suspect, Crime, Evidence) :-
    findall(E, (
        (has_motive(Suspect, Crime), E = has_motive);
        (was_near_crime_scene(Suspect, Crime), E = was_near_crime_scene);
        (has_fingerprint_on_weapon(Suspect, Crime), E = has_fingerprint_on_weapon);
        (eyewitness_identification(Suspect, Crime), E = eyewitness_identification);
        (has_bank_transaction(Suspect, Crime), E = has_bank_transaction);
        (owns_fake_identity(Suspect, Crime), E = owns_fake_identity)
    ), Evidence).

% Vérifie si un suspect existe
suspect_exists(Suspect) :-
    suspect(Suspect).

% Vérifie si un type de crime existe
crime_exists(Crime) :-
    crime_type(Crime).

% =============================================================================
% PRÉDICATS D'ANALYSE (COMPATIBILITÉ)
% =============================================================================

% Analyse la raison de la culpabilité pour un vol
analyze_theft_guilt(Suspect, Reason) :-
    is_guilty(Suspect, vol),
    Reason = 'Mobile + proximité des lieux + empreintes sur l\'arme'.

analyze_theft_guilt(Suspect, Reason) :-
    \+ is_guilty(Suspect, vol),
    Reason = 'Conditions insuffisantes pour le vol (mobile + proximité + empreintes requis)'.

% Analyse la raison de la culpabilité pour un assassinat
analyze_murder_guilt(Suspect, Reason) :-
    is_guilty(Suspect, assassinat),
    (   has_fingerprint_on_weapon(Suspect, assassinat) ->
        Reason = 'Mobile + proximité des lieux + empreintes sur l\'arme'
    ;   eyewitness_identification(Suspect, assassinat) ->
        Reason = 'Mobile + proximité des lieux + identification par témoin oculaire'
    ).

analyze_murder_guilt(Suspect, Reason) :-
    \+ is_guilty(Suspect, assassinat),
    Reason = 'Conditions insuffisantes pour l\'assassinat (mobile + proximité + [empreintes OU témoin] requis)'.

% Analyse la raison de la culpabilité pour une escroquerie
analyze_fraud_guilt(Suspect, Reason) :-
    is_guilty(Suspect, escroquerie),
    (   has_bank_transaction(Suspect, escroquerie) ->
        Reason = 'Preuve d\'escroquerie: transaction bancaire suspecte'
    ;   owns_fake_identity(Suspect, escroquerie) ->
        Reason = 'Preuve d\'escroquerie: possession de fausse identité'
    ).

analyze_fraud_guilt(Suspect, Reason) :-
    \+ is_guilty(Suspect, escroquerie),
    Reason = 'Conditions insuffisantes pour l\'escroquerie (transaction bancaire OU fausse identité requis)'.

% Prédicat unifié pour analyser la culpabilité
analyze_guilt(Suspect, Crime, Reason) :-
    (   Crime = vol ->
        analyze_theft_guilt(Suspect, Reason)
    ;   Crime = assassinat ->
        analyze_murder_guilt(Suspect, Reason)
    ;   Crime = escroquerie ->
        analyze_fraud_guilt(Suspect, Reason)
    ;   Reason = 'Type de crime non supporté'
    ).

% =============================================================================
% UTILITAIRES DE DEBUG ET TEST
% =============================================================================

% Vider complètement la base de données
clear_all_data :-
    retractall(suspect(_)),
    retractall(crime_type(_)),
    retractall(has_motive(_, _)),
    retractall(was_near_crime_scene(_, _)),
    retractall(has_fingerprint_on_weapon(_, _)),
    retractall(eyewitness_identification(_, _)),
    retractall(has_bank_transaction(_, _)),
    retractall(owns_fake_identity(_, _)).

% Afficher l'état actuel de la base
show_current_state :-
    get_all_suspects(Suspects),
    get_all_crimes(Crimes),
    format('=== ÉTAT ACTUEL DE LA BASE ===~n'),
    format('Suspects: ~w~n', [Suspects]),
    format('Crimes: ~w~n', [Crimes]),
    format('==============================~n').

% =============================================================================
% INITIALISATION
% =============================================================================

:- initialization(init_dynamic_knowledge_base).

init_dynamic_knowledge_base :-
    write('=== BASE DE CONNAISSANCES PROLOG DYNAMIQUE CHARGÉE ==='), nl,
    write('Prédicats dynamiques disponibles pour modification en temps réel'), nl,
    show_current_state,
    write('====================================================='), nl.
